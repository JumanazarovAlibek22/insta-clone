    // ==================== DATA ====================
    let currentUser = JSON.parse(localStorage.getItem('insta_user')) || null;
    let users = JSON.parse(localStorage.getItem('insta_users')) || [];
    let posts = JSON.parse(localStorage.getItem('insta_posts')) || [];
    let stories = JSON.parse(localStorage.getItem('insta_stories')) || [];
    
    // Sample data
    if (users.length === 0) {
        users = [
            { id: 1, username: "john_doe", fullname: "John Doe", avatar: "👨", bio: "Developer | Designer", followers: [], following: [] },
            { id: 2, username: "jane_smith", fullname: "Jane Smith", avatar: "👩", bio: "Photographer 📸", followers: [], following: [] },
            { id: 3, username: "alex_wilson", fullname: "Alex Wilson", avatar: "🧑", bio: "Travel lover ✈️", followers: [], following: [] }
        ];
    }
    
    if (posts.length === 0) {
        posts = [
            { id: 1, userId: 1, imageUrl: "https://picsum.photos/600/600?random=1", caption: "Beautiful day! 🌞", likes: [2], comments: [{ userId: 2, text: "Amazing!", date: new Date() }], date: new Date() },
            { id: 2, userId: 2, imageUrl: "https://picsum.photos/600/600?random=2", caption: "Nature lover 🍃", likes: [1], comments: [], date: new Date() },
            { id: 3, userId: 1, imageUrl: "https://picsum.photos/600/600?random=3", caption: "Coding all day 💻", likes: [], comments: [], date: new Date() }
        ];
    }
    
    if (stories.length === 0) {
        stories = [
            { id: 1, userId: 1, imageUrl: "https://picsum.photos/400/600?random=10", date: new Date() },
            { id: 2, userId: 2, imageUrl: "https://picsum.photos/400/600?random=11", date: new Date() }
        ];
    }
    
    function saveData() {
        localStorage.setItem('insta_user', JSON.stringify(currentUser));
        localStorage.setItem('insta_users', JSON.stringify(users));
        localStorage.setItem('insta_posts', JSON.stringify(posts));
        localStorage.setItem('insta_stories', JSON.stringify(stories));
    }
    
    // ==================== AUTH ====================
    function checkAuth() {
        if (!currentUser) {
            const username = prompt("👋 Xush kelibsiz!\nInstagram'ga kiring\n\nUsername kiriting (yangi bo'lsa yaratiladi):");
            if (username && username.trim()) {
                let user = users.find(u => u.username === username);
                if (!user) {
                    user = {
                        id: Date.now(),
                        username: username,
                        fullname: username,
                        avatar: username.substring(0, 2).toUpperCase(),
                        bio: "Instagram user",
                        followers: [],
                        following: []
                    };
                    users.push(user);
                }
                currentUser = user;
                saveData();
            }
        }
        updateUI();
        renderAll();
    }
    
    function updateUI() {
        const sidebarProfile = document.getElementById('sidebarProfile');
        if (sidebarProfile && currentUser) {
            sidebarProfile.innerHTML = `
                <div class="profile-avatar">${currentUser.avatar}</div>
                <div class="profile-info">
                    <div class="profile-name">${currentUser.username}</div>
                    <div class="profile-username">${currentUser.fullname}</div>
                </div>
            `;
        }
    }
    
    // ==================== RENDER FEED ====================
    function renderFeed() {
        const container = document.getElementById('feedPosts');
        if (!container) return;
        
        // Sort posts by date (newest first)
        const sortedPosts = [...posts].sort((a,b) => new Date(b.date) - new Date(a.date));
        
        if (sortedPosts.length === 0) {
            container.innerHTML = '<div style="text-align:center; padding:50px;">📭 Hozircha postlar yo\'q. Yangi post qo\'shing!</div>';
            return;
        }
        
        container.innerHTML = sortedPosts.map(post => {
            const user = users.find(u => u.id === post.userId);
            const isLiked = post.likes.includes(currentUser?.id);
            const comments = post.comments || [];
            
            return `
                <div class="post-card">
                    <div class="post-header">
                        <div class="post-user" onclick="showUserProfile(${post.userId})">
                            <div class="post-avatar">${user?.avatar || '👤'}</div>
                            <div>
                                <div class="post-username">${user?.username || 'Unknown'}</div>
                                <div class="post-location">${user?.bio || ''}</div>
                            </div>
                        </div>
                        <div>•••</div>
                    </div>
                    <div class="post-image">
                        <img src="${post.imageUrl}" alt="Post" onerror="this.src='https://picsum.photos/600/600'">
                    </div>
                    <div class="post-actions">
                        <button onclick="likePost(${post.id})">${isLiked ? '❤️' : '🤍'}</button>
                        <button onclick="showComments(${post.id})">💬</button>
                        <button>📤</button>
                    </div>
                    <div class="post-likes">❤️ ${post.likes.length} ta like</div>
                    <div class="post-caption">
                        <strong>${user?.username || 'Unknown'}</strong> ${post.caption}
                    </div>
                    <div class="post-comments" onclick="showComments(${post.id})">
                        ${comments.length > 0 ? `💬 ${comments.length} ta kommentariyani ko'rish` : '💬 Kommentariya qoldiring'}
                    </div>
                    <div class="post-time">${formatDate(post.date)}</div>
                </div>
            `;
        }).join('');
    }
    
    // ==================== RENDER STORIES ====================
    function renderStories() {
        const container = document.getElementById('storiesList');
        if (!container) return;
        
        const userStories = stories.filter(s => s.userId !== currentUser?.id);
        const myStory = stories.find(s => s.userId === currentUser?.id);
        
        let storiesHtml = '';
        
        // Add story button
        storiesHtml += `
            <div class="story" onclick="addStory()">
                <div class="story-ring" style="background: #dbdbdb;">
                    <div class="story-img" style="background: #efefef; font-size: 30px;">➕</div>
                </div>
                <div class="story-name">Siz</div>
            </div>
        `;
        
        // Other stories
        userStories.forEach(story => {
            const user = users.find(u => u.id === story.userId);
            storiesHtml += `
                <div class="story" onclick="viewStory(${story.id})">
                    <div class="story-ring">
                        <div class="story-img" style="background-image: url('${story.imageUrl}'); background-size: cover;"> </div>
                    </div>
                    <div class="story-name">${user?.username || 'User'}</div>
                </div>
            `;
        });
        
        container.innerHTML = storiesHtml;
    }
    
    // ==================== RENDER PROFILE ====================
    function renderProfile() {
        const profileInfo = document.getElementById('profileInfo');
        const profilePosts = document.getElementById('profilePosts');
        
        if (!currentUser) return;
        
        const userPosts = posts.filter(p => p.userId === currentUser.id);
        const followersCount = users.filter(u => u.followers?.includes(currentUser.id)).length;
        const followingCount = currentUser.following?.length || 0;
        
        profileInfo.innerHTML = `
            <div style="display: flex; gap: 40px; align-items: center; margin-bottom: 30px; flex-wrap: wrap;">
                <div style="width: 150px; height: 150px; border-radius: 50%; background: linear-gradient(135deg, #f09433, #d62976, #962fbf); display: flex; align-items: center; justify-content: center;">
                    <div style="width: 140px; height: 140px; border-radius: 50%; background: white; display: flex; align-items: center; justify-content: center; font-size: 60px;">${currentUser.avatar}</div>
                </div>
                <div>
                    <div style="display: flex; gap: 20px; align-items: center; margin-bottom: 15px;">
                        <h2>${currentUser.username}</h2>
                        <button class="btn-primary" onclick="editProfile()">Profils tahrirlash</button>
                    </div>
                    <div style="display: flex; gap: 30px; margin-bottom: 15px;">
                        <div><strong>${userPosts.length}</strong> post</div>
                        <div><strong>${followersCount}</strong> followers</div>
                        <div><strong>${followingCount}</strong> following</div>
                    </div>
                    <div><strong>${currentUser.fullname}</strong></div>
                    <div style="color:#8e8e8e;">${currentUser.bio}</div>
                </div>
            </div>
        `;
        
        if (userPosts.length === 0) {
            profilePosts.innerHTML = '<div style="text-align:center; padding:50px; grid-column: span 3;">📭 Hali post yo\'q</div>';
        } else {
            profilePosts.innerHTML = userPosts.map(post => `
                <div style="aspect-ratio: 1/1; background: #f0f0f0;">
                    <img src="${post.imageUrl}" style="width:100%; height:100%; object-fit:cover;" onclick="alert('Post: ${post.caption}')">
                </div>
            `).join('');
        }
    }
    
    // ==================== RENDER SUGGESTIONS ====================
    function renderSuggestions() {
        const container = document.getElementById('suggestionsList');
        if (!container) return;
        
        const suggestions = users.filter(u => u.id !== currentUser?.id && !currentUser?.following?.includes(u.id)).slice(0, 5);
        
        if (suggestions.length === 0) {
            container.innerHTML = '<div style="text-align:center;">Barcha foydalanuvchilarga obuna bo\'ldingiz!</div>';
            return;
        }
        
        container.innerHTML = suggestions.map(user => `
            <div class="suggestion-item">
                <div class="suggestion-avatar">${user.avatar}</div>
                <div class="suggestion-info">
                    <div class="suggestion-name">${user.username}</div>
                    <div style="font-size:12px; color:#8e8e8e;">Tavsiya qilinadi</div>
                </div>
                <div class="suggestion-follow" onclick="followUser(${user.id})">Obuna bo'lish</div>
            </div>
        `).join('');
    }
    
    // ==================== ACTIONS ====================
    function likePost(postId) {
        if (!currentUser) return;
        const post = posts.find(p => p.id === postId);
        if (post) {
            const index = post.likes.indexOf(currentUser.id);
            if (index === -1) {
                post.likes.push(currentUser.id);
            } else {
                post.likes.splice(index, 1);
            }
            saveData();
            renderFeed();
        }
    }
    
    let currentPostId = null;
    
    function showComments(postId) {
        currentPostId = postId;
        const post = posts.find(p => p.id === postId);
        if (!post) return;
        
        const comments = post.comments || [];
        const container = document.getElementById('commentsList');
        
        container.innerHTML = comments.map(c => {
            const user = users.find(u => u.id === c.userId);
            return `
                <div style="display: flex; gap: 12px; margin-bottom: 16px;">
                    <div style="width: 32px; height: 32px; border-radius: 50%; background: #ddd; display: flex; align-items: center; justify-content: center;">${user?.avatar || '👤'}</div>
                    <div>
                        <strong>${user?.username || 'Unknown'}</strong>
                        <div style="font-size: 14px;">${c.text}</div>
                        <div style="font-size: 10px; color:#8e8e8e;">${formatDate(c.date)}</div>
                    </div>
                </div>
            `;
        }).join('');
        
        if (comments.length === 0) {
            container.innerHTML = '<div style="text-align:center;">Hozircha kommentariya yo\'q</div>';
        }
        
        document.getElementById('commentsModal').style.display = 'flex';
    }
    
    function addComment() {
        const input = document.getElementById('newComment');
        const text = input.value.trim();
        
        if (!text || !currentPostId) return;
        if (!currentUser) return;
        
        const post = posts.find(p => p.id === currentPostId);
        if (post) {
            if (!post.comments) post.comments = [];
            post.comments.push({
                userId: currentUser.id,
                text: text,
                date: new Date()
            });
            saveData();
            input.value = '';
            showComments(currentPostId);
            renderFeed();
        }
    }
    
    function followUser(userId) {
        if (!currentUser) return;
        
        if (!currentUser.following) currentUser.following = [];
        if (!currentUser.following.includes(userId)) {
            currentUser.following.push(userId);
            const user = users.find(u => u.id === userId);
            if (user) {
                if (!user.followers) user.followers = [];
                user.followers.push(currentUser.id);
            }
        }
        saveData();
        renderSuggestions();
        updateUI();
    }
    
    function createPost() {
        const imageUrl = document.getElementById('postImageUrl').value;
        const caption = document.getElementById('postCaption').value;
        
        if (!imageUrl) {
            alert("Rasm URL manzilini kiriting!");
            return;
        }
        
        const newPost = {
            id: Date.now(),
            userId: currentUser.id,
            imageUrl: imageUrl,
            caption: caption || "",
            likes: [],
            comments: [],
            date: new Date()
        };
        
        posts.unshift(newPost);
        saveData();
        
        closeModal('postModal');
        document.getElementById('postImageUrl').value = '';
        document.getElementById('postCaption').value = '';
        
        renderFeed();
        alert("✅ Post joylandi!");
    }
    
    function addStory() {
        const imageUrl = prompt("Story uchun rasm URL manzilini kiriting:");
        if (imageUrl) {
            const newStory = {
                id: Date.now(),
                userId: currentUser.id,
                imageUrl: imageUrl,
                date: new Date()
            };
            stories.push(newStory);
            saveData();
            renderStories();
            alert("✅ Story qo'shildi!");
        }
    }
    
    function viewStory(storyId) {
        const story = stories.find(s => s.id === storyId);
        if (story) {
            const user = users.find(u => u.id === story.userId);
            document.getElementById('storyUsername').innerText = user?.username || 'User';
            document.getElementById('storyImage').src = story.imageUrl;
            document.getElementById('storyModal').style.display = 'flex';
        }
    }
    
    function editProfile() {
        const newBio = prompt("Bio matnini kiriting:", currentUser.bio);
        if (newBio !== null) {
            currentUser.bio = newBio;
            saveData();
            renderProfile();
            updateUI();
        }
    }
    
    function searchUsers() {
        const query = document.getElementById('searchInput').value.toLowerCase();
        const suggestions = users.filter(u => u.id !== currentUser?.id && (u.username.toLowerCase().includes(query) || u.fullname.toLowerCase().includes(query)));
        
        const suggestionsContainer = document.getElementById('suggestionsList');
        if (suggestionsContainer && query) {
            suggestionsContainer.innerHTML = suggestions.map(user => `
                <div class="suggestion-item">
                    <div class="suggestion-avatar">${user.avatar}</div>
                    <div class="suggestion-info">
                        <div class="suggestion-name">${user.username}</div>
                        <div style="font-size:12px;">${user.fullname}</div>
                    </div>
                    <div class="suggestion-follow" onclick="followUser(${user.id})">Obuna</div>
                </div>
            `).join('');
        } else if (!query) {
            renderSuggestions();
        }
    }
    
    function showUserProfile(userId) {
        const user = users.find(u => u.id === userId);
        if (user && userId !== currentUser?.id) {
            alert(`${user.username}\n${user.bio}\n\nFollowers: ${user.followers?.length || 0}`);
        }
    }
    
    function formatDate(date) {
        if (!date) return "Hozirgi vaqt";
        const d = new Date(date);
        const now = new Date();
        const diff = Math.floor((now - d) / 1000 / 60);
        
        if (diff < 1) return "Hozir";
        if (diff < 60) return `${diff} daqiqa oldin`;
        if (diff < 1440) return `${Math.floor(diff / 60)} soat oldin`;
        return `${Math.floor(diff / 1440)} kun oldin`;
    }
    
    function showCreatePostModal() {
        if (!currentUser) return;
        document.getElementById('postModal').style.display = 'flex';
    }
    
    function closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }
    
    // ==================== PAGE NAVIGATION ====================
    function showPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`${page}Page`).classList.add('active');
        
        if (page === 'feed') {
            renderFeed();
            renderStories();
        }
        if (page === 'profile') {
            renderProfile();
        }
    }
    
    function loadSuggestions() {
        renderSuggestions();
    }
    
    function renderAll() {
        renderFeed();
        renderStories();
        renderProfile();
        renderSuggestions();
    }
    
    // Close modals on click outside
    window.onclick = function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    }
    
    // ==================== INIT ====================
    checkAuth();