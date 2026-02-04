import { Component, HostListener, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { HttpClient } from '@angular/common/http'
import { AuthService } from '../../services/auth.service'
import { ThemeToggle } from '../../services/theme-toggle'
import { Router } from '@angular/router';

interface AussageDto { id:string; inhalt:string }
interface Statement extends AussageDto { punktzahl:number }
interface BewertungDto { aussageId: string; punkte: number }

@Component({
  selector:'app-voting',
  standalone:true,
  imports:[CommonModule,RouterModule],
  templateUrl:'./voting.html',
  styleUrl:'./voting.scss'
})
export class Voting implements OnInit {
  private readonly apiBase='http://localhost:8080'
  private readonly apiApi=this.apiBase+'/api'

  statements:Statement[]=[]
  compactPoints = false;

  genutztePunkte=0
  punkteProAussage = 3;
  maxGesamtPunkte = 0;

  buttonsVisible=false
  darfSpeichern=false

  public bewertungFinal=false

  // Confirm Modal
  showConfirm = false;
  private pendingSave = false

  // ✅ Overlimit Modal (NEU)
  showLimitModal = false;
  limitTitle = '';
  limitSub = '';

  isScrolledToBottom=false

  saveSuccessMessage:string|null=null
  saveErrorMessage:string|null=null

  constructor(
    private http:HttpClient,
    private auth:AuthService,
    private themeService:ThemeToggle,
    private router: Router
  ){}

  ngOnInit(){ this.ladeAussagen() }

  toggleTheme(){ this.themeService.toggleTheme() }

  @HostListener('window:scroll')
  onScroll(): void {
    const threshold = 180;
    this.compactPoints = window.scrollY > threshold;
  }

  private ladeAussagen(){
    this.http.get<AussageDto[]>(`${this.apiApi}/aussagen`).subscribe({
      next:data=>{
        this.statements=data.map(a=>({...a,punktzahl:0}))
        this.maxGesamtPunkte = this.statements.length * this.punkteProAussage;

        this.ladeBewertungenVomBackend();
        this.berechneGenutztePunkte()
      },
      error:err=>console.error('Fehler beim Laden der Aussagen:',err)
    })
  }

  private ladeBewertungenVomBackend() {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;

    this.http.get<BewertungDto[]>(`${this.apiBase}/bewertungen/kandidat/${kandidatId}`).subscribe({
      next: (rows) => {
        const list = rows ?? [];

        if (list.length === 0) {
          this.bewertungFinal = false;
          this.buttonsVisible = true;
          this.berechneGenutztePunkte();
          return;
        }

        const map = new Map<string, number>();
        for (const r of list) map.set(String(r.aussageId), Number(r.punkte) || 0);

        for (const s of this.statements) {
          s.punktzahl = map.get(String(s.id)) ?? 0;
        }

        this.bewertungFinal = true;
        this.buttonsVisible = false;
        this.saveSuccessMessage = 'Ihre Bewertungen sind bereits gespeichert.';
        this.saveErrorMessage = null;
        this.berechneGenutztePunkte();
      },
      error: (err) => {
        console.error('Fehler beim Laden der Bewertungen vom Backend:', err);
        this.buttonsVisible = true;
      }
    });
  }

  private getRatingsKey(){ const id=this.auth.getId(); return id?`kandidat-ratings-${id}`:null }
  private getFinalKey(){ const id=this.auth.getId(); return id?`kandidat-ratings-final-${id}`:null }

  private speichereBewertungenInLocalStorage(){
    const k=this.getRatingsKey(); if(!k)return
    const daten:any={}
    for(const s of this.statements){ daten[s.id] = s.punktzahl ?? 0; }
    localStorage.setItem(k,JSON.stringify(daten))
  }

  private speichereFinalStatusInLocalStorage(){
    const k=this.getFinalKey(); if(!k)return
    localStorage.setItem(k,'true')
  }

  // ✅ Overlimit Modal helpers (NEU)
  private openLimitModal(altPunkte: number) {
    const verbleibend = this.maxGesamtPunkte - (this.genutztePunkte - altPunkte);
    this.limitTitle = `Maximal ${this.maxGesamtPunkte} Punkte erlaubt.`;
    this.limitSub = `Verfügbare Punkte: ${Math.max(0, verbleibend)}`;
    this.showLimitModal = true;
  }

  closeLimitModal() {
    this.showLimitModal = false;
  }

  bewerteAussage(item:Statement,p:number){
    if(this.bewertungFinal)return
    if(p<0||p>10)return

    const alt = item.punktzahl || 0;

    // toggle: wenn 1 und schon 1 -> 0
    const ziel=(p===1&&item.punktzahl===1)?0:p

    const neu=this.genutztePunkte - alt + ziel

    // ✅ statt return ohne Feedback -> Modal wie beim Wähler
    if(neu>this.maxGesamtPunkte){
      this.openLimitModal(alt);
      return;
    }

    item.punktzahl=ziel
    this.saveSuccessMessage=null
    this.saveErrorMessage=null
    this.berechneGenutztePunkte()
  }

  private berechneGenutztePunkte(){
    this.genutztePunkte=this.statements.map(s=>s.punktzahl||0).reduce((a,b)=>a+b,0)
    this.darfSpeichern = true;
    this.buttonsVisible = !this.bewertungFinal;
  }

  speichereBewertung(){
    const id=this.auth.getId()
    if(!id){ this.saveErrorMessage='Keine Kandidaten-ID gefunden. Bitte erneut einloggen.'; return }
    this.showConfirm = true;
    return;
  }

  confirmSave(ok: boolean) {
    this.showConfirm = false;
    if (!ok) return;

    const id=this.auth.getId()
    if(!id){ this.saveErrorMessage='Keine Kandidaten-ID gefunden. Bitte erneut einloggen.'; return }

    const liste = this.statements

    this.saveErrorMessage=null
    this.saveSuccessMessage='Bewertungen wurden gespeichert.'
    this.bewertungFinal=true
    this.buttonsVisible=false

    this.speichereFinalStatusInLocalStorage()
    this.speichereBewertungenInLocalStorage()

    for(const s of liste){
      const body={ kandidatId:id, aussageId:s.id, punkte:s.punktzahl ?? 0  }
      this.http.post(`${this.apiBase}/bewertungen`,body).subscribe({
        next:()=>{},
        error:err=>console.error('Fehler beim Speichern',s.id,err)
      })
    }
    this.router.navigate(['/profil']).catch(err => console.error(err));
  }

  abbrechen(): void {
    if (this.bewertungFinal) return;

    this.statements.forEach(s => (s.punktzahl = 0));
    this.genutztePunkte = 0;
    this.darfSpeichern = false;
    this.buttonsVisible = false;
    this.saveSuccessMessage = null;
    this.saveErrorMessage = null;

    this.router.navigate(['/profil']).catch(err => console.error(err));
  }
}
