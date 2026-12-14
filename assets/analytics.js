/* Shared Yandex Metrika integration. Only explicitly allowed goal IDs are sent. */
(()=>{
    'use strict';
    if(window.TrainerAnalytics)return;
    const id=115055658;
    const src='https://mc.yandex.ru/metrika/tag.js?id='+id;
    const goals=new Set(["grade_select","subject_select","test_select","variant_select","training_start","training_finish","training_retry","support_open","support_click"]);
    const trainerPage=/\/trainers\//.test(location.pathname);
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for(let j=0;j<e.scripts.length;j++){if(e.scripts[j].src===r)return;}
        k=e.createElement(t);a=e.getElementsByTagName(t)[0];k.async=1;k.src=r;a.parentNode.insertBefore(k,a);
    })(window,document,'script',src,'ym');
    try{
        window.ym(id,'init',{ssr:true,clickmap:!trainerPage,webvisor:false,referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});
    }catch(_){}
    function goal(name,callback){
        if(!goals.has(name)||typeof window.ym!=='function')return false;
        try{
            if(typeof callback==='function')window.ym(id,'reachGoal',name,{},callback);
            else window.ym(id,'reachGoal',name);
            return true;
        }catch(_){return false;}
    }
    let navigating=false;
    function navigate(name,url){
        if(navigating)return;
        navigating=true;
        let done=false;
        const go=()=>{
            if(done)return;
            done=true;
            window.clearTimeout(timer);
            location.assign(url);
        };
        // Do not block a trainer if the analytics script or network is unavailable.
        const timer=window.setTimeout(go,400);
        if(!goal(name,go))go();
    }
    window.TrainerAnalytics=Object.freeze({goal,navigate});
})();
