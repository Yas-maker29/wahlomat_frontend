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

  //wv punkte der kandidat bisher verteilt hat
  genutztePunkte=0

 //höchstens 30 puntke insg verteilbar
  maxGesamtPunkte=30

  //ob button speichern ode rabrechen angezeigt wird  egrade
  buttonsVisible=false

//ob man aktuell speichern darf also nur genau dann wenn 30 punkte verteilt
  darfSpeichern=false

  //wenn einmal endgültig gespeichert darf nichts mehr verändert werden
  public bewertungFinal=false

//genutzt erst wenn man ganz runter scrollt
  isScrolledToBottom=false


  //texte die oben als rückmeldung gezeigt werden
  saveSuccessMessage:string|null=null
  saveErrorMessage:string|null=null

  //zugriff aud hilfsdienste
  constructor(private http:HttpClient, private auth:AuthService, private themeService:ThemeToggle, /* Abbrechen-Button leitet zur Profilseite weiter */ private router: Router){}

  ngOnInit(){ this.ladeAussagen() }//holt ausagen aus server

//darkmode knopf
  toggleTheme(){ this.themeService.toggleTheme() }

  //erkennt ob ganz nach unten gescrollt
  @HostListener('window:scroll',[]) onWindowScroll(){
    const pos=window.innerHeight+window.scrollY
    const height=document.body.offsetHeight
    this.isScrolledToBottom = height-pos < 50
  }

  //holt alle ausagen vom server und legt in die liste
  private ladeAussagen(){
    this.http.get<AussageDto[]>(`${this.apiApi}/aussagen`).subscribe({
      next:data=>{
        //jede aussage bekommt zusätzlich ein startwert für 0 punkte zb
        this.statements=data.map(a=>({...a,punktzahl:0}))

//dalls es schon gespeicherte bewertungen gib aus dem browser
        this.ladeBewertungenAusLocalStorage()
  //falls schon einmal final gespeichert wurde
        this.ladeFinalStatusAusLocalStorage()
//rechnet aus wv punkte bisher genutzt wurden
        this.berechneGenutztePunkte()
      },
      error:err=>console.error('Fehler beim Laden der Aussagen:',err)
    })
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
    this.speichereBewertungenInLocalStorage()//und dann merken
  }
//rechnet zsm wv punkte isgesamt vergeben wurden
  private berechneGenutztePunkte(){
    this.genutztePunkte=this.statements.map(s=>s.punktzahl||0).reduce((a,b)=>a+b,0)
    //darf speihern nur wenn man genau 30 pkt verteilt
    this.darfSpeichern=this.genutztePunkte===this.maxGesamtPunkte

    //anzeigen falls etwas bewertet wurde und noch nicht final ist
    this.buttonsVisible=!this.bewertungFinal && this.genutztePunkte>0
  }
//ausgeführt wenn man auf bewertung speichern klick
  speichereBewertung(){
    const id=this.auth.getId()
    if(!id){ this.saveErrorMessage='Keine Kandidaten-ID gefunden. Bitte erneut einloggen.'; return }

 const ok = confirm(
    'Achtung: Speichern ist endgültig.\n\nWenn Sie jetzt speichern, können Sie später nichts mehr ändern.'
  );
  if (!ok) return;


    //falls nicht genau 30 pkt vergeben sind
    //if(!this.darfSpeichern){
     // this.saveErrorMessage=`Sie müssen genau ${this.maxGesamtPunkte} Punkte verteilen.`; return
    //}

    //liste aller aussagen die pkt bekommen haben
    const liste = this.statements

    /*const liste=this.statements.filter(s=>s.punktzahl>0)
    const sum=liste.map(s=>s.punktzahl).reduce((a,b)=>a+b,0)

    //wenn summe der punkte nicht 30 its
    if(sum!==this.maxGesamtPunkte){
      this.saveErrorMessage=`Sie müssen genau ${this.maxGesamtPunkte} Punkte verteilen.`; return
    }*/

    /*//wenn überhaupt keine aussage bewertet wurte
    if(liste.length===0){ this.saveErrorMessage='Keine Bewertungen gesetzt.'; return }*/

    //erfolgsmeldungz zeigen
    this.saveErrorMessage=null
    this.saveSuccessMessage='Bewertungen wurden gespeichert.'
    this.bewertungFinal=true
    this.buttonsVisible=false

    //im browser merken dass endgültig gspeichert wurde
    this.speichereFinalStatusInLocalStorage()
    this.speichereBewertungenInLocalStorage()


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

  const k = this.getRatingsKey();
  if (k) localStorage.removeItem(k);

  // dann navigieren zum profil
  this.router.navigate(['/profil']).catch(err => console.error(err));
}

}

