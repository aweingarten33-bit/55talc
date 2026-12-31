/* ===== FILL THIS IN BEFORE LAUNCH. It sets the whole site. ===== */
window.SITE={
 firm:'',    // law firm's full name and city
 lawyer:'',  // the lawyer responsible for this site
 phone:'555-555-5555',   // number that a person answers, such as 1-800-000-0000
 reply:'',   // how soon the firm has agreed to answer, such as 'within one business day'
 email:'delaquest@yahoo.com', // TEST ONLY. Requests open as a filled-in email to this address until form is set
 form:''     // https address that receives each request, as JSON
};
/* ================================================================ */
addEventListener('DOMContentLoaded',()=>{const S=window.SITE,f=(q,v)=>v&&document.querySelectorAll(q).forEach(e=>e.textContent=v);f('.sp',S.firm);f('.sl',S.lawyer);f('.sph',S.phone);document.querySelectorAll('a.sph').forEach(a=>{a.href='tel:'+S.phone.replace(/\D/g,'')})});
