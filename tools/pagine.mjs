// Le pagine del sito nelle due lingue, i vecchi indirizzi e i dati dell'azienda
export const ORIGIN='https://europeanmanagement.eu';
export const PAGES=[
 {key:'home',it:'/',en:'/en',prio:'1.0'},
 {key:'comunicazione',it:'/consulenza-strategica',en:'/en/strategic-consulting',prio:'0.9',name:{it:'Consulenza strategica',en:'Strategic consulting'}},
 {key:'policy',it:'/digital-for-public-policy',en:'/en/digital-for-public-policy',prio:'0.9',name:{it:'Digital for Public Policy',en:'Digital for Public Policy'}},
 {key:'formazione',it:'/management-institute',en:'/en/management-institute',prio:'0.9',name:{it:'Management Institute',en:'Management Institute'}},
 {key:'chiSiamo',it:'/chi-siamo',en:'/en/about',prio:'0.8',name:{it:'Chi siamo',en:'About us'}},
 {key:'privacy',it:'/privacy',en:'/en/privacy',legal:true,name:{it:'Informativa privacy',en:'Privacy notice'}},
 {key:'cookie',it:'/cookie',en:'/en/cookies',legal:true,name:{it:'Cookie policy',en:'Cookie policy'}}];
// indirizzi del sito precedente (e nomi alternativi) -> pagina nuova
export const REDIRECTS={'/consulenza-direzionale':'/consulenza-strategica','/management':'/consulenza-strategica','/marketing':'/consulenza-strategica','/comunicazione-strategica':'/consulenza-strategica','/digital':'/digital-for-public-policy','/digital-public-policy':'/digital-for-public-policy','/public-policy':'/digital-for-public-policy','/e-learning':'/management-institute','/signup':'/management-institute','/institute':'/management-institute','/academy':'/management-institute','/formazione':'/management-institute','/tech-hub':'/','/internazionale':'/','/about':'/en/about','/contatti':'/#contatti'};
export const ORG={
 '@type':'ProfessionalService','@id':ORIGIN+'/#organization',name:'European Management Institute',legalName:'European Management Institute S.r.l.',alternateName:'EMI',url:ORIGIN+'/',
 logo:{'@type':'ImageObject','@id':ORIGIN+'/#logo',url:ORIGIN+'/logo-emi.png',width:512,height:512},image:ORIGIN+'/og/home-it.jpg',
 vatID:'IT02604960225',taxID:'02604960225',
 foundingDate:'2020-11-05',email:'direzione@europeanmanagement.eu',slogan:'Business consulting & Public policy',
 contactPoint:{'@type':'ContactPoint',contactType:'customer service',email:'direzione@europeanmanagement.eu',availableLanguage:['it','en']},
 areaServed:[{'@type':'Country',name:'Italy'},{'@type':'Place',name:'European Union'}],
 knowsAbout:['Consulenza strategica','Public policy','Advocacy','Business diplomacy','Citizen satisfaction','Comunicazione integrata','Formazione manageriale','Partenariato pubblico-privato','OSINT','Intelligenza artificiale'],
 knowsLanguage:['it','en'],
 sameAs:['https://www.facebook.com/EuropeanManagementInstituteItalia/'],
 subjectOf:[{'@type':'NewsArticle',headline:"La startup trentina che vuole produrre la cannabis terapeutica di Stato",datePublished:'2022-12-02',publisher:{'@type':'Organization',name:'il Dolomiti'},url:'https://www.ildolomiti.it/economia/2022/la-startup-trentina-che-vuole-produrre-la-cannabis-terapeutica-di-stato-recuperiamo-il-100-dellacqua-utilizzata-puntiamo-al-bando-del-ministero-della-difesa'}],
 address:{'@type':'PostalAddress',streetAddress:"Viale San Francesco d'Assisi 10",postalCode:'38121',addressLocality:'Trento',addressRegion:'TN',addressCountry:'IT'}};
// chiave pubblica per avvisare Bing e gli altri motori a ogni pubblicazione (indexnow.org): il file /<chiave>.txt la conferma
export const INDEXNOW='935782dee67b063dd0bf5bd96595da38';
