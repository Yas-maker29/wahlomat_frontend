import { Component, HostListener, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { HttpClient } from '@angular/common/http'
import { AuthService } from '../../services/auth.service'
import { ThemeToggle } from '../../services/theme-toggle'
//  Button abbrechen soll zum Profil führen.
import { Router } from '@angular/router';



//beide interface zeigen quasi wie der datensatz aussehen soll
//also aussagetdo zb wie die aussage aus dem backend geliefert wird und statement auch bloß mit der eigenene punktzahl dazu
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
  //server
  private readonly apiBase='http://localhost:8080'
  private readonly apiApi=this.apiBase+'/api'

//liste mit allen aussagen die man bewerten kann
  statements:Statement[]=[]
  compactPoints = false;

  //wv punkte der kandidat bisher verteilt hat
  genutztePunkte=0

  punkteProAussage = 3;
  maxGesamtPunkte = 0;

  //ob button speichern ode rabrechen angezeigt wird  egrade
  buttonsVisible=false

//ob man aktuell speichern darf also nur genau dann wenn 30 punkte verteilt
  darfSpeichern=false

  //wenn einmal endgültig gespeichert darf nichts mehr verändert werden
  public bewertungFinal=false
//öffnet schließt modal
  showConfirm = false;
private pendingSave = false
//genutzt erst wenn man ganz runter scrollt
  isScrolledToBottom=false


  //texte die oben als rückmeldung gezeigt werden
  saveSuccessMessage:string|null=null
  saveErrorMessage:string|null=null

  //zugriff aud hilfsdienste
  constructor(private http:HttpClient, private auth:AuthService, private themeService:ThemeToggle, /* Abbrechen-Button leitet zur Profilseite weiter */ private router: Router){}

  ngOnInit(){ this.ladeAussagen() }//holt ausagen aus server

  toggleTheme(){ this.themeService.toggleTheme() }

  //erkennt ob ganz nach unten gescrollt
  @HostListener('window:scroll')
  onScroll(): void {
    const threshold = 180;
    this.compactPoints = window.scrollY > threshold;
  }


  //holt alle ausagen vom server und legt in die liste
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


  //wenn vorhanden => final + buttons aus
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


//schlüsselname im speicher für bewertungen
  private getRatingsKey(){ const id=this.auth.getId(); return id?`kandidat-ratings-${id}`:null }
  //schlüsselname für finalen status
  private getFinalKey(){ const id=this.auth.getId(); return id?`kandidat-ratings-final-${id}`:null }

  //lädt alte bewertungen aus dem browser falls es diese gab
  private ladeBewertungenAusLocalStorage(){
    const key=this.getRatingsKey(); if(!key)return
    const raw=localStorage.getItem(key); if(!raw)return
    try{
      const saved=JSON.parse(raw)
      //man geht jede aussage durch und setzen die punktzahl
      for(const s of this.statements) s.punktzahl=saved[s.id]??0
    }catch(e){ console.warn('Fehler beim Lesen von LocalStorage',e) }
  }

  //prüft ob man früher schonmal final gepspeichert hat
  private ladeFinalStatusAusLocalStorage(){
    const k=this.getFinalKey(); if(!k)return
    this.bewertungFinal=localStorage.getItem(k)==='true'
    if(this.bewertungFinal) this.buttonsVisible=false
  }
//speichert die aktuelle punktebverteilung im browser
  private speichereBewertungenInLocalStorage(){
    const k=this.getRatingsKey(); if(!k)return
    const daten:any={}

    for(const s of this.statements){ daten[s.id] = s.punktzahl ?? 0; }
    localStorage.setItem(k,JSON.stringify(daten))
  }

  //merkt sich dass final gespeichert wurde
  private speichereFinalStatusInLocalStorage(){
    const k=this.getFinalKey(); if(!k)return
    localStorage.setItem(k,'true')
  }

  //wenn man auf kreis klickt:
  bewerteAussage(item:Statement,p:number){
    if(this.bewertungFinal)return//nichts mehr ändern nach final speichern
    if(p<0||p>10)return//nur zahlen zwischen 0-10 erlaubt

    //wenn zb auf 1 klickt und da aber 1 schon war dann auf 0 zurücksetzen
    const ziel=(p===1&&item.punktzahl===1)?0:p

    //neue gesamtsumme berechnen
    const neu=this.genutztePunkte - (item.punktzahl||0) + ziel
    if(neu>this.maxGesamtPunkte)return//nicht über 30 hinaus

    item.punktzahl=ziel
    this.saveSuccessMessage=null
    this.saveErrorMessage=null
    this.berechneGenutztePunkte()//neu berechnen
     }
//rechnet zsm wv punkte isgesamt vergeben wurden
  private berechneGenutztePunkte(){
    this.genutztePunkte=this.statements.map(s=>s.punktzahl||0).reduce((a,b)=>a+b,0)
    //darf speihern nur wenn man genau 30 pkt verteilt
    this.darfSpeichern = true;//speichern immer erlaubr
    this.buttonsVisible = !this.bewertungFinal;//buttons immer sichtbar wenn nicht final
  }
//ausgeführt wenn man auf bewertung speichern klick
  speichereBewertung(){
    const id=this.auth.getId()
    if(!id){ this.saveErrorMessage='Keine Kandidaten-ID gefunden. Bitte erneut einloggen.'; return }
    this.showConfirm = true;
    return;//sstoppt alte save logik


    //falls nicht genau 30 pkt vergeben sind
    //if(!this.darfSpeichern){
     // this.saveErrorMessage=`Sie müssen genau ${this.maxGesamtPunkte} Punkte verteilen.`; return
    //}

    //liste aller aussagen die pkt bekommen haben
    const liste = this.statements

    //erfolgsmeldungz zeigen
    this.saveErrorMessage=null
    this.saveSuccessMessage='Bewertungen wurden gespeichert.'
    this.bewertungFinal=true
    this.buttonsVisible=false



    //jetzt jede bewertung einzeln ans backend schicken
    //falls server fehler UI trz gesperrt
    for(const s of liste){
      const body={ kandidatId:id, aussageId:s.id, punkte:s.punktzahl ?? 0  }
      this.http.post(`${this.apiBase}/bewertungen`,body).subscribe({
        next:()=>{},
        error:err=>console.error('Fehler beim Speichern',s.id,err)
      })
    }
    this.router.navigate(['/profil']).catch(err => console.error(err));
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



//wenn man abrechen klickt alles wieder wie a anfang
abbrechen(): void {
  console.log('abbrechen');

  if (this.bewertungFinal) return;

  // reset
  this.statements.forEach(s => (s.punktzahl = 0));
  this.genutztePunkte = 0;
  this.darfSpeichern = false;
  this.buttonsVisible = false;
  this.saveSuccessMessage = null;
  this.saveErrorMessage = null;



  // dann navigieren zum profil
  this.router.navigate(['/profil']).catch(err => console.error(err));
}

}

