function updateModes() {
    const detail = location.pathname.includes('detail');
    const paths = detail ? ['detail.html','shura-detail.html','detail-en.html'] : ['./','shura.html','english.html'];
    document.querySelectorAll('#mode-switcher a').forEach((a,i) => {
        a.href = paths[i] + location.search + location.hash;
    });
}
document.addEventListener('DOMContentLoaded',updateModes);
window.addEventListener('popstate',updateModes);
window.addEventListener('hashchange',updateModes);

function localCatalog(client) {
    const en = document.documentElement.lang === 'en';
    const artists = {
        yasha: ['Moonshadow Yaksha','Lead guitar & sound design','Yaksha plays precise, fast lines over Crimson Shura’s heavy rhythms. Delay and dark harmonies give her melodies room to breathe.',
        'At 178 cm, Yaksha cuts a distinctive silhouette with long black hair and curved horns in the blue stage light.\n\nHer phrasing pairs rapid legato runs with slides, harmonics and wide bends. A sudden stop can be as expressive as a flurry of notes. She favors responsive AKASHURA Superstrats in black, midnight blue, moon white and violet.'],
        'akashura-crimson-asura':['Crimson Shura','Lead guitar & rhythm','Crimson Shura anchors the duo with heavy riffs and explosive leads, switching between blue and violet AKASHURA Superstrats.',
        'Standing 200 cm tall, Crimson Shura is instantly recognizable by his red skin, twin horns and flame-red hair.\n\nHis riffs give Yaksha’s melodies a rhythmic foundation. When the two guitars trade leads, the contrast between his attack and her lingering echoes defines the sound of AKASHURA.']
    };
    function prepare(entry) {
        const f = entry.fields;
        if (!f) return;
        if (!en) {
            for (const key of ['title','name','description','summary','subseriesName','role','biography','qrDescription']) {
                if(typeof f[key]==='string') f[key]=traditional(f[key]).replaceAll('電 Bass','電貝斯');
            }
            if(f.slug==='electric-bass') f.description='探索四弦與五弦電貝斯，從清晰的指彈音色到厚實的低頻。';
            if(f.slug==='electric-guitars') f.description='探索 AKASHURA 與 YAKSHA 兩大系列，依手感、音色與配色挑選電吉他。';
            if(f.slug==='accessories') f.description='拾音器、琴袋與硬體配件。';
            return;
        }
        if(Object.hasOwn(artists,f.slug)) [f.name,f.role,f.summary,f.biography]=artists[f.slug];
        if(f.slug==='electric-guitars') f.description='Compare neck profiles, pickups and finishes across the AKASHURA and YAKSHA series.';
        if(f.slug==='electric-bass') f.description='Explore four- and five-string basses for fusion and metal.';
        if(f.slug==='accessories') f.description='Pickups, gig bags and hardware.';
        if(f.title) f.title=f.title.replace(/(修行|红莲业火|焚天|寂灭|幽月)\s*\/\s*/g,'').replace('Chaos of Blade','HEAVENSCORCH').replace('AKSHURA','AKASHURA');
        if(window.englishTranslate) for(const key of ['title','name','description','summary','subseriesName','series','role','brandStory']) if(typeof f[key]==='string') f[key]=window.englishTranslate(f[key]);
    }
    return new Proxy(client,{get(target,key){
        if(!['getEntry','getEntries'].includes(key)) return target[key];
        return async (...args)=>{
            const result=await target[key](...args);
            for(const entry of result.items || [result]) prepare(entry);
            return result;
        };
    }});
}
