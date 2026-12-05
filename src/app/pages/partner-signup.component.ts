import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../core/firebase';
@Component({standalone:true, imports:[FormsModule,RouterLink],styleUrl:'./partner-signup.component.css',templateUrl:'./partner-signup.component.html'})
export class PartnerSignupComponent {
 menuOpen=signal(false); name=''; business=''; cnpj=''; crdd=''; phone=''; city=''; email=''; consent=false; whatsappConsent=false;
 readonly busy=signal(false); readonly error=signal(''); readonly success=signal(''); readonly groupUrl=signal(''); readonly welcomeEmail=signal('unknown');
 async register(){
  if(this.busy() || this.success()) return;
  this.error.set('');
  if(!functions){this.error.set('Firebase não configurado.');return;}
  this.busy.set(true);
  try {
   const result=await httpsCallable<unknown,{ok:boolean;groupUrl:string;welcomeEmail?:string}>(functions,'registerPendingPartner')({name:this.name,business:this.business,cnpj:this.cnpj,crdd:this.crdd,phone:this.phone,city:this.city,email:this.email,consent:this.consent,whatsappConsent:this.whatsappConsent});
   if (!result.data.ok) throw new Error('Cadastro não confirmado');
   this.welcomeEmail.set(result.data.welcomeEmail ?? 'unknown'); this.groupUrl.set('https://chat.whatsapp.com/Gu5Pa1Sbd6wH3O8gRw0Czu'); this.success.set('Solicitação recebida! Aguarde o contato da nossa equipe para a ativação comercial.');
  } catch(e:unknown){this.error.set((e as {code?:string}).code==='functions/already-exists'?'Email já cadastrado':(e as {code?:string}).code==='functions/invalid-argument'?'Confira os dados obrigatórios, incluindo WhatsApp com DDD.':'Não foi possível concluir. Tente novamente ou fale com nossa equipe.');}
  finally{this.busy.set(false);}
 }
}
