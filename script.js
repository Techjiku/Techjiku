// Analytics initialisation
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag("js", new Date());
gtag("config", "G-C1JP572RQT");

const menuToggle = document.getElementById("menuToggle");
// Lightweight monochrome theme switch. A single composited overlay supplies the sweep.
const themeToggle=document.getElementById("themeToggle");
const themeMeta=document.querySelector('meta[name="theme-color"]');
const savedTheme=(()=>{try{return localStorage.getItem("techjiku-theme");}catch{return null;}})();
const initialTheme=savedTheme==="dark"?"dark":"light";
document.documentElement.dataset.theme=initialTheme;
let themeSweep=null;
let themeSweepAnimation=null;
function getThemeSweep(){
  if(!themeSweep){
    themeSweep=document.createElement("div");
    themeSweep.className="theme-transition-overlay";
    themeSweep.setAttribute("aria-hidden","true");
    document.body.appendChild(themeSweep);
  }
  return themeSweep;
}
function applyTheme(theme,animate=true){
  const next=theme==="dark"?"dark":"light";
  const dark=next==="dark";
  document.documentElement.dataset.theme=next;
  themeToggle?.setAttribute("aria-pressed",String(dark));
  themeToggle?.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");
  if(themeMeta)themeMeta.setAttribute("content",dark?"#111111":"#f2f2f0");
  try{localStorage.setItem("techjiku-theme",next);}catch{}
  if(!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("animate" in Element.prototype)) return;
  const sweep=getThemeSweep();
  themeSweepAnimation?.cancel();
  themeSweepAnimation=sweep.animate(
    [{transform:"translate3d(110%,0,0)"},{transform:"translate3d(-110%,0,0)"}],
    {duration:520,easing:"cubic-bezier(.22,.7,.18,1)",fill:"none"}
  );
  themeSweepAnimation.onfinish=()=>{themeSweepAnimation=null;};
}
applyTheme(initialTheme,false);
themeToggle?.addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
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

// Spring-follow hero glass: pointer tracking works for mouse, pen and touch.
const heroVisual=document.querySelector(".hero-visual");
const heroGlass=heroVisual?.querySelector(".hero-glass");
if(heroVisual && heroGlass){
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let targetX=0,targetY=0,targetRotate=0;
  let currentX=0,currentY=0,currentRotate=0;
  let velocityX=0,velocityY=0,velocityRotate=0;
  let frameId=0;
  let activePointer=null;

  const animateGlass=()=>{
    if(reducedMotion){
      currentX=targetX;currentY=targetY;currentRotate=targetRotate;
      velocityX=0;velocityY=0;velocityRotate=0;
    }else{
      // Damped spring physics: inertia creates a small, natural overshoot on return.
      const spring=0.16,damping=0.76;
      velocityX=(velocityX+(targetX-currentX)*spring)*damping;
      velocityY=(velocityY+(targetY-currentY)*spring)*damping;
      velocityRotate=(velocityRotate+(targetRotate-currentRotate)*spring)*damping;
      currentX+=velocityX;currentY+=velocityY;currentRotate+=velocityRotate;
    }
    heroGlass.style.setProperty("--glass-x",currentX.toFixed(2)+"px");
    heroGlass.style.setProperty("--glass-y",currentY.toFixed(2)+"px");
    heroGlass.style.setProperty("--glass-rotate",currentRotate.toFixed(2)+"deg");
    const settled=Math.abs(targetX-currentX)<0.08 && Math.abs(targetY-currentY)<0.08 && Math.abs(targetRotate-currentRotate)<0.08 &&
      Math.abs(velocityX)<0.08 && Math.abs(velocityY)<0.08 && Math.abs(velocityRotate)<0.08;
    if(settled){
      currentX=targetX;currentY=targetY;currentRotate=targetRotate;
      velocityX=0;velocityY=0;velocityRotate=0;
      heroGlass.style.setProperty("--glass-x",currentX+"px");
      heroGlass.style.setProperty("--glass-y",currentY+"px");
      heroGlass.style.setProperty("--glass-rotate",currentRotate+"deg");
      frameId=0;
      return;
    }
    frameId=window.requestAnimationFrame(animateGlass);
  };
  const moveGlass=(event)=>{
    if(event.pointerType==="touch" && activePointer!==event.pointerId) return;
    const bounds=heroVisual.getBoundingClientRect();
    const nx=Math.max(-1,Math.min(1,((event.clientX-bounds.left)/bounds.width-.5)*2));
    const ny=Math.max(-1,Math.min(1,((event.clientY-bounds.top)/bounds.height-.5)*2));
    targetX=nx*25;
    targetY=ny*22;
    targetRotate=nx*7-ny*3;
    if(!frameId) frameId=window.requestAnimationFrame(animateGlass);
  };
  const resetGlass=()=>{
    activePointer=null;
    targetX=0;targetY=0;targetRotate=0;
    if(!frameId) frameId=window.requestAnimationFrame(animateGlass);
  };
  heroVisual.addEventListener("pointerenter",event=>{if(event.pointerType!=="touch")moveGlass(event);});
  heroVisual.addEventListener("pointermove",moveGlass);
  heroVisual.addEventListener("pointerleave",event=>{if(event.pointerType!=="touch")resetGlass();});
  heroVisual.addEventListener("pointerdown",event=>{
    if(event.pointerType==="touch" || event.pointerType==="pen"){
      activePointer=event.pointerId;
      moveGlass(event);
    }
  });
  heroVisual.addEventListener("pointerup",event=>{
    if(activePointer===event.pointerId)resetGlass();
  });
  heroVisual.addEventListener("pointercancel",resetGlass);
  heroVisual.addEventListener("lostpointercapture",resetGlass);
}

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
