// ========== KITOBLAR BAZASI ==========
let books = [];

// Kitoblarni yuklash
async function loadBooks() {
    try {
        console.log("Kitoblar yuklanmoqda...");
        const response = await fetch('admin/get_books.php');
        
        if (!response.ok) {
            throw new Error('Server xatosi: ' + response.status);
        }
        
        books = await response.json();
        console.log("Yuklangan kitoblar soni:", books.length);
        console.log("Kitoblar:", books);
        
        renderBooks(books);
        
        const totalSpan = document.getElementById('totalBooks');
        if (totalSpan) totalSpan.textContent = books.length;
        
    } catch (error) {
        console.error('Xatolik:', error);
        document.getElementById('booksGrid').innerHTML = '<div class="col-span-full text-center py-20 text-red-500">❌ Kitoblarni yuklashda xatolik! Backendni tekshiring.</div>';
        showLocalBooks();
    }
}

// Kitoblarni ko'rsatish
function renderBooks(filteredBooks) {
    console.log("renderBooks chaqirildi, kitoblar soni:", filteredBooks ? filteredBooks.length : 0);
    
    const grid = document.getElementById('booksGrid');
    if (!grid) {
        console.error("booksGrid elementi TOPILMADI!");
        return;
    }
    
    if (!filteredBooks || filteredBooks.length === 0) {
        grid.innerHTML = '<div class="col-span-full text-center py-20 text-gray-500">📚 Hozircha kitoblar mavjud emas</div>';
        return;
    }
    
    grid.innerHTML = '';
    
    filteredBooks.forEach(book => {
        let imageUrl = book.cover;
        if (!imageUrl || imageUrl === '' || imageUrl === null) {
            imageUrl = 'https://picsum.photos/id/24/300/420';
        }
        
        const card = document.createElement('div');
        card.className = 'book-card bg-white dark:bg-gray-800 rounded-3xl overflow-hidden shadow';
        card.innerHTML = `
            <img src="${imageUrl}" 
                 class="w-full h-80 object-cover" 
                 alt="${book.title}"
                 onerror="this.src='https://picsum.photos/id/24/300/420'">
            <div class="p-6">
                <div class="text-sm text-indigo-600 font-semibold mb-1">${escapeHtml(book.genre)}</div>
                <h3 class="font-semibold text-lg leading-tight mb-2">${escapeHtml(book.title)}</h3>
                <p class="text-gray-500 dark:text-gray-400 text-sm">${escapeHtml(book.author)}</p>
                <div class="mt-6">
                    <button onclick="downloadBook(${book.id})" 
                            class="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:scale-105 transition transform text-white py-3 rounded-2xl text-sm font-medium">
                        📥 Yuklab olish
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
    
    console.log(`✅ ${filteredBooks.length} ta kitob ko'rsatildi!`);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

window.downloadBook = function(id) {
    window.open(`backend/download_book.php?id=${id}`, '_blank');
}

const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = books.filter(b => 
            b.title.toLowerCase().includes(term) || 
            b.author.toLowerCase().includes(term)
        );
        renderBooks(filtered);
    });
}

window.filterByGenre = function(genre) {
    const filtered = books.filter(b => b.genre === genre);
    renderBooks(filtered);
    document.getElementById('books').scrollIntoView({ behavior: 'smooth' });
    if (searchInput) searchInput.value = '';
}

function initDarkMode() {
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;
    
    const html = document.documentElement;
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'dark') {
        html.classList.add('dark');
        themeToggle.innerHTML = '<i class="fas fa-sun text-xl"></i>';
    } else {
        html.classList.remove('dark');
        themeToggle.innerHTML = '<i class="fas fa-moon text-xl"></i>';
    }
    
    themeToggle.onclick = function() {
        if (html.classList.contains('dark')) {
            html.classList.remove('dark');
            themeToggle.innerHTML = '<i class="fas fa-moon text-xl"></i>';
            localStorage.setItem('theme', 'light');
        } else {
            html.classList.add('dark');
            themeToggle.innerHTML = '<i class="fas fa-sun text-xl"></i>';
            localStorage.setItem('theme', 'dark');
        }
    };
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const name = document.getElementById('contactName').value;
        const email = document.getElementById('contactEmail').value;
        const message = document.getElementById('contactMessage').value;
        
        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('message', message);
        
        const statusDiv = document.getElementById('messageStatus');
        if (statusDiv) {
            statusDiv.classList.remove('hidden');
            statusDiv.innerHTML = '<div class="text-blue-600">⏳ Yuborilmoqda...</div>';
        }
        
        try {
            const response = await fetch('backend/save_message.php', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                if (statusDiv) {
                    statusDiv.innerHTML = '<div class="text-green-600">✅ Xabaringiz muvaffaqiyatli yuborildi!</div>';
                    setTimeout(() => statusDiv.classList.add('hidden'), 3000);
                }
                contactForm.reset();
            } else {
                if (statusDiv) {
                    statusDiv.innerHTML = '<div class="text-red-600">❌ Xatolik: ' + (result.message || 'Noma\'lum xato') + '</div>';
                }
            }
        } catch (error) {
            console.error('Xatolik:', error);
            if (statusDiv) {
                statusDiv.innerHTML = '<div class="text-red-600">❌ Server bilan bog\'lanishda xatolik</div>';
            }
        }
    });
}

function showLocalBooks() {
    const localBooks = [
        {id: 1, title: "O'tgan kunlar", author: "Abdulla Qodiriy", genre: "Roman", cover: "https://picsum.photos/id/1015/300/420"},
        {id: 2, title: "Shum bola", author: "G'afur G'ulom", genre: "Bolalar", cover: "https://picsum.photos/id/201/300/420"},
        {id: 3, title: "1984", author: "George Orwell", genre: "Roman", cover: "https://picsum.photos/id/237/300/420"},
    ];
    books = localBooks;
    renderBooks(books);
    console.log("Zaxira kitoblar ko'rsatilmoqda");
}

window.onload = function() {
    console.log("Sahifa yuklandi!");
    loadBooks();
    initDarkMode();
};