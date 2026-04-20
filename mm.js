 const API_KEY = '1cf50e6248dc270629e802686245c2c8';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// العناصر الأساسية من الـ HTML
const main = document.getElementById('main');
const searchInput = document.getElementById('search');
const header = document.getElementById('header');
const modal = document.getElementById('trailer-modal');
const iframe = document.getElementById('youtube-player');
const closeModal = document.getElementById('close-modal');

// قائمة ضخمة من المسلسلات والأفلام الأسطورية
const giantList = [
    'Teen Wolf', 'The Witcher', 'Spider-Man', 'Superman', 'Smallville', 
    'Breaking Bad', 'The Walking Dead', 'Stranger Things', 'Dark', 
    'Peaky Blinders', 'Game of Thrones', 'Interstellar', 'Inception', 
    'The Boys', 'Narcos', 'Prison Break', 'Vikings', 'Avengers', 
    'The Last of Us', 'Batman'
];

// 1. تغيير شكل الهيدر عند النزول بالماوس
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
});

// 2. دالة جلب القائمة الضخمة عند فتح الموقع
async function loadInitialMovies() {
    main.innerHTML = ''; // تنظيف الشاشة
    
    for (let i = 0; i < giantList.length; i++) {
        const title = giantList[i];
        const res = await fetch(`${BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURI(title)}`);
        const data = await res.json();
        
        if (data.results.length > 0) {
            const item = data.results[0];
            createCard(item, i); // تمرير (i) لعمل تأخير في الأنيميشن
        }
    }
}

// 3. دالة إنشاء الكارت (البوستر) في الموقع
function createCard(item, index) {
    const title = item.title || item.name;
    const posterPath = item.poster_path;
    const mediaType = item.media_type || 'movie'; // نوع العمل (فيلم أم مسلسل)
    const id = item.id;

    // تخطي الأعمال التي ليس لها صورة
    if (!posterPath) return;

    const card = document.createElement('div');
    card.classList.add('movie-card');
    
    // تأخير الأنيميشن لكي تظهر الكروت بتسلسل رائع
    card.style.animationDelay = `${index * 0.1}s`;

    card.innerHTML = `
        <img src="${IMG_URL + posterPath}" alt="${title}">
        <div class="play-trailer-btn">▶ الإعلان التشويقي</div>
        <div class="movie-info">
            <h3>${title}</h3>
        </div>
    `;

    // عند الضغط على الكارت، اذهب واجلب الإعلان
    card.addEventListener('click', () => {
        fetchTrailer(id, mediaType);
    });

    main.appendChild(card);
}

// 4. دالة جلب الإعلان من السيرفر وعرضه في اليوتيوب
async function fetchTrailer(id, mediaType) {
    try {
        const res = await fetch(`${BASE_URL}/${mediaType}/${id}/videos?api_key=${API_KEY}`);
        const data = await res.json();
        
        // البحث عن فيديو نوعه "Trailer"
        const trailer = data.results.find(video => video.type === 'Trailer');

        if (trailer) {
            // تركيب رابط اليوتيوب وفتح النافذة
            iframe.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1`;
            modal.classList.add('active');
        } else {
            alert('عذراً، الإعلان التشويقي غير متوفر لهذا العمل حالياً.');
        }
    } catch (error) {
        alert('حدث خطأ في جلب الإعلان.');
    }
}

// 5. إغلاق نافذة الإعلان
closeModal.addEventListener('click', () => {
    modal.classList.remove('active');
    iframe.src = ''; // إيقاف الفيديو عند الإغلاق
});

// 6. تشغيل محرك البحث عند الضغط على Enter
searchInput.addEventListener('keypress', async (e) => {
    if(e.key === 'Enter') {
        const term = searchInput.value;
        if(term) {
            main.innerHTML = '';
            const res = await fetch(`${BASE_URL}/search/multi?api_key=${API_KEY}&query=${term}`);
            const data = await res.json();
            data.results.forEach((item, index) => createCard(item, index));
        } else {
            loadInitialMovies();
        }
    }
});

// تشغيل الموقع لأول مرة
loadInitialMovies();