const query=new URLSearchParams(location.search),productId=query.get('product')||'front';
if(!document.querySelector('script[src="/assets/tracker.js"]')){const tracker=document.createElement('script');tracker.src='/assets/tracker.js';tracker.defer=true;document.head.appendChild(tracker)}
let config,commasCheckout,commasReady=false,submitting=false;
const $=id=>document.getElementById(id),wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const buttonLabel=()=>`Complete Secure Order — <span>${config?.product?.formatted||''}</span>`;
function error(message){$('error').textContent=message;$('submit').disabled=false;$('submit').innerHTML=buttonLabel();submitting=false}
function normalizePhone(value){const digits=String(value||'').replace(/\D/g,'');return digits.length===10?`+1${digits}`:digits.startsWith('1')&&digits.length===11?`+${digits}`:String(value||'').trim()}
async function completeCommas(transactionId){
  if(!transactionId)throw Error('Payment was approved, but the confirmation number was missing. Please contact support.');
  localStorage.setItem('wificode_pending_commas_transaction',String(transactionId));
  for(let attempt=0;attempt<12;attempt++){
    try{const response=await fetch('/api/checkout/commas-complete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({transactionId})}),result=await response.json();if(response.ok){localStorage.removeItem('wificode_pending_commas_transaction');location.assign(result.next);return}if(response.status<500&&response.status!==404&&response.status!==409&&response.status!==429)throw Error(result.error||'Payment confirmation failed');if(attempt===11)throw Error(result.error||'Your payment was approved, but the next page could not load. Refresh this page to continue without another charge.')}catch(e){if(attempt===11)throw e}await wait(Math.min(1000+attempt*500,5000));
  }
}
async function resumePending(){const transactionId=localStorage.getItem('wificode_pending_commas_transaction');if(!transactionId)return;submitting=true;$('submit').disabled=true;$('submit').textContent='Restoring your approved order…';try{await completeCommas(transactionId)}catch(e){error(e.message)}}
async function mountCommas(){
  $('legacyCardFields').hidden=true;$('legacyCardFields').querySelectorAll('input').forEach(input=>input.disabled=true);$('commasCardFields').hidden=false;$('paymentConsentText').textContent='I authorize this one-time charge and securely storing my payment method with Commas for optional one-click upgrades I choose on subsequent pages.';$('paymentFinePrint').textContent='Your card details are encrypted and processed securely by Commas and are never stored on this site.';
  commasCheckout=PaymentCheckout.create({creatorId:config.creatorId,productId:config.productId,checkoutSessionSecret:config.checkoutSessionSecret,environment:'production',showSubmitButton:false,collectPhone:true,containerOptions:{width:'100%',height:'390px'},theme:{theme:'light',accent_color:'#25a64a',show_product_info:false,show_coupon_row:false,show_headings:false,show_powered_by:false,product_layout:'right',fields:{email:{hide:true},first_name:{hide:true},last_name:{hide:true},phone:{hide:true},address:{hide:true}}}});
  commasCheckout.attachToElement($('commasCheckout'));
  commasCheckout.on('checkout:success',async data=>{try{await completeCommas(data?.transactionId||data?.transaction_id)}catch(e){$('error').textContent=e.message}});
  commasCheckout.on('checkout:error',e=>{$('error').textContent=e?.message||e?.data?.errorMessage||'Checkout could not load.'});
  commasCheckout.on('form:submission_error',e=>{error(e?.data?.errorMessage||e?.message||'Payment could not be completed.')});
  await commasCheckout.init();
  commasReady=true;
  const syncField=event=>{if(!commasReady)return;const id=event.target.id,value=event.target.value.trim();try{if(id==='email'&&value)commasCheckout.setEmail(value);else if(id==='firstName'&&value)commasCheckout.setFirstName(value);else if(id==='lastName'&&value)commasCheckout.setLastName(value);else if(id==='phone'&&value)commasCheckout.setPhone(normalizePhone(value));else if(['address','city','state','zip'].includes(id))commasCheckout.setAddress({country:'US',line1:$('address').value.trim(),city:$('city').value.trim(),state:$('state').value.trim(),postal_code:$('zip').value.trim()})}catch{}};
  ['email','firstName','lastName','phone','address','city','state','zip'].forEach(id=>{const field=$(id);field.addEventListener('input',syncField);field.addEventListener('change',syncField);if(field.value)field.dispatchEvent(new Event('change'))});
  $('submit').disabled=false;$('submit').innerHTML=buttonLabel();
}
fetch(`/api/checkout/config?product=${encodeURIComponent(productId)}`).then(r=>r.json().then(d=>{if(!r.ok)throw Error(d.error);return d})).then(async data=>{config=data;$('productName').textContent=data.product.name;$('productPrice').textContent=data.product.formatted;$('submit').querySelector('span').textContent=data.product.formatted;if(data.gateway==='commas')await mountCommas()}).catch(e=>error(e.message));
$('cardNumber').addEventListener('input',e=>e.target.value=e.target.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim());
$('paymentForm').addEventListener('submit',async event=>{
  event.preventDefault();if(!config||submitting)return error('Checkout is still loading.');
  if(config.gateway==='commas'){
    if(!event.currentTarget.reportValidity())return;if(!commasReady||!commasCheckout?.isFormReady())return error('The secure payment form is still loading. Please wait a moment.');
    try{submitting=true;$('error').textContent='';$('submit').disabled=true;$('submit').textContent='Securely processing…';commasCheckout.setEmail($('email').value.trim());commasCheckout.setFirstName($('firstName').value.trim());commasCheckout.setLastName($('lastName').value.trim());commasCheckout.setPhone(normalizePhone($('phone').value));commasCheckout.setAddress({country:'US',line1:$('address').value.trim(),city:$('city').value.trim(),state:$('state').value.trim(),postal_code:$('zip').value.trim()});await wait(600);commasCheckout.submitForm({paymentMethod:'card',forceValidation:true})}catch(e){error(e.message||'Payment could not be completed.')}return;
  }
  $('error').textContent='';$('submit').disabled=true;$('submit').textContent='Securely processing…';const cardData={cardNumber:$('cardNumber').value.replace(/\D/g,''),month:$('expMonth').value,year:$('expYear').value,cardCode:$('cardCode').value,zip:$('zip').value,fullName:$('cardName').value};Accept.dispatchData({authData:{apiLoginID:config.apiLoginId,clientKey:config.publicClientKey},cardData},async response=>{if(response.messages.resultCode==='Error')return error(response.messages.message.map(m=>m.text).join(' '));try{const payload={product:productId,opaqueData:response.opaqueData,first_name:$('firstName').value,last_name:$('lastName').value,email:$('email').value,phone:$('phone').value,address:$('address').value,city:$('city').value,state:$('state').value,zip:$('zip').value,country:'US',consent:$('consent').checked};const result=await fetch('/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)}),data=await result.json();if(!result.ok)throw Error(data.error||'Payment could not be completed');location.href=data.next}catch(e){error(e.message)}});
});
