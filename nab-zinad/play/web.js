// the browser copy: no store purchases and no ads; the account library is loaded early so that Safari lets the Google window open
window.HuntAds={rewarded:async()=>'none',interstitial:async()=>{}};
addEventListener('load',()=>setTimeout(()=>{FB.up().catch(()=>{})},1500));
for(const e of['gesturestart','gesturechange'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});
