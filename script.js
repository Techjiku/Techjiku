// Analytics initialisation
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag("js", new Date());
gtag("config", "G-C1JP572RQT");

const menuToggle = document.getElementById("menuToggle");
const primaryNav = document.getElementById("primaryNav");
const inquiryForm = document.getElementById("inquiryForm");
const formStatus = document.getElementById("formStatus");
const currentYear = document.getElementById("currentYear");

function setMenuOpen(open){
  if(!menuToggle || !primaryNav) return;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  primaryNav.classList.toggle("open", open);
}
menuToggle?.addEventListener("click",()=>setMenuOpen(menuToggle.getAttribute("aria-expanded")!=="true"));
primaryNav?.addEventListener("click",event=>{if(event.target.closest("a"))setMenuOpen(false);});
document.addEventListener("keydown",event=>{if(event.key==="Escape")setMenuOpen(false);});
currentYear && (currentYear.textContent=String(new Date().getFullYear()));

// Reserve image dimensions in HTML and reveal images only after decode/load.
document.querySelectorAll(".media-loading img").forEach(img=>{
  const wrapper=img.closest(".media-loading");
  const reveal=()=>wrapper?.classList.add("is-loaded");
  if(img.complete && img.naturalWidth>0){reveal();return;}
  img.addEventListener("load",reveal,{once:true});
  img.addEventListener("error",()=>wrapper?.classList.add("is-failed"),{once:true});
});

// Contact form: no optimistic success claim. Show pending state immediately,
// then report success only after Web3Forms confirms receipt.
async function submitForm(event){
  event.preventDefault();
  if(!inquiryForm || !formStatus) return;
  if(!inquiryForm.reportValidity()) return;
  const button=inquiryForm.querySelector('button[type="submit"]');
  const label=button?.querySelector(".submit-label");
  const original=label?.textContent || "Send enquiry";
  if(button) button.disabled=true;
  if(label) label.textContent="Sending…";
  formStatus.dataset.state="pending";
  formStatus.textContent="Sending your enquiry securely. Please keep this page open.";
  const controller=new AbortController();
  const timeoutId=window.setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch("https://api.web3forms.com/submit",{
      method:"POST",headers:{Accept:"application/json"},body:new FormData(inquiryForm),signal:controller.signal
    });
    const result=await response.json();
    if(!response.ok || !result.success) throw new Error(result.message || "The enquiry could not be sent. Please try again.");
    inquiryForm.reset();
    formStatus.dataset.state="success";
    formStatus.textContent="Thanks — your enquiry has been sent. We’ll be in touch soon.";
  }catch(error){
    formStatus.dataset.state="error";
    const reason=error?.name==="AbortError"?"The request timed out. Please check your connection and try again.":(error instanceof Error?error.message:"Something went wrong.");
    formStatus.textContent=reason+" You can also email jikutech@gmail.com.";
  }finally{
    window.clearTimeout(timeoutId);
    if(button) button.disabled=false;
    if(label) label.textContent=original;
  }
}
inquiryForm?.addEventListener("submit",submitForm);
