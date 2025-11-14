// State
let friends = [];
let currentFriend = null;
let currentInteractions = [];

// API Base URL
const API_URL = '/api';

// DOM Elements
const friendsList = document.getElementById('friendsList');
const detailView = document.getElementById('detailView');
const searchInput = document.getElementById('searchInput');
const addFriendBtn = document.getElementById('addFriendBtn');
const friendModal = document.getElementById('friendModal');
const interactionModal = document.getElementById('interactionModal');
const closeModal = document.getElementById('closeModal');
const closeInteractionModal = document.getElementById('closeInteractionModal');
const cancelBtn = document.getElementById('cancelBtn');
const cancelInteractionBtn = document.getElementById('cancelInteractionBtn');
const friendForm = document.getElementById('friendForm');
const interactionForm = document.getElementById('interactionForm');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadFriends();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    addFriendBtn.addEventListener('click', () => openFriendModal());
    closeModal.addEventListener('click', () => closeFriendModal());
    closeInteractionModal.addEventListener('click', () => closeInteractionModalFunc());
    cancelBtn.addEventListener('click', () => closeFriendModal());
    cancelInteractionBtn.addEventListener('click', () => closeInteractionModalFunc());
    friendForm.addEventListener('submit', handleFriendSubmit);
    interactionForm.addEventListener('submit', handleInteractionSubmit);
    searchInput.addEventListener('input', handleSearch);

    // Close modals on outside click
    friendModal.addEventListener('click', (e) => {
        if (e.target === friendModal) closeFriendModal();
    });
    interactionModal.addEventListener('click', (e) => {
        if (e.target === interactionModal) closeInteractionModalFunc();
    });
}

// API Functions
async function loadFriends() {
    try {
        const response = await fetch(`${API_URL}/friends`);
        friends = await response.json();
        renderFriendsList();
    } catch (error) {
        console.error('Error loading friends:', error);
        alert('Failed to load friends');
    }
}

async function loadInteractions(friendId) {
    try {
        const response = await fetch(`${API_URL}/friends/${friendId}/interactions`);
        currentInteractions = await response.json();
        renderFriendDetails();
    } catch (error) {
        console.error('Error loading interactions:', error);
    }
}

async function saveFriend(friendData) {
    try {
        const friendId = document.getElementById('friendId').value;
        const url = friendId ? `${API_URL}/friends/${friendId}` : `${API_URL}/friends`;
        const method = friendId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(friendData)
        });

        if (!response.ok) throw new Error('Failed to save friend');

        await loadFriends();
        closeFriendModal();

        if (friendId) {
            selectFriend(friendId);
        }
    } catch (error) {
        console.error('Error saving friend:', error);
        alert('Failed to save friend');
    }
}

async function deleteFriend(friendId) {
    if (!confirm('Are you sure you want to delete this friend?')) return;

    try {
        await fetch(`${API_URL}/friends/${friendId}`, { method: 'DELETE' });
        await loadFriends();
        currentFriend = null;
        detailView.innerHTML = `
            <div class="empty-state">
                <h2>Select a friend to view details</h2>
                <p>or add a new friend to get started</p>
            </div>
        `;
    } catch (error) {
        console.error('Error deleting friend:', error);
        alert('Failed to delete friend');
    }
}

async function saveInteraction(interactionData) {
    try {
        const response = await fetch(`${API_URL}/interactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(interactionData)
        });

        if (!response.ok) throw new Error('Failed to save interaction');

        await loadFriends();
        await loadInteractions(interactionData.friend_id);
        closeInteractionModalFunc();
    } catch (error) {
        console.error('Error saving interaction:', error);
        alert('Failed to save interaction');
    }
}

async function handleSearch(e) {
    const query = e.target.value.trim();

    if (!query) {
        await loadFriends();
        return;
    }

    try {
        const response = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`);
        friends = await response.json();
        renderFriendsList();
    } catch (error) {
        console.error('Error searching:', error);
    }
}

// Render Functions
function renderFriendsList() {
    if (friends.length === 0) {
        friendsList.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No friends yet</p>';
        return;
    }

    friendsList.innerHTML = friends.map(friend => {
        const lastContact = friend.last_contact || friend.last_interaction;
        const lastContactText = lastContact
            ? `Last contact: ${formatDate(lastContact)}`
            : 'No interactions yet';

        return `
            <div class="friend-item ${currentFriend?.id === friend.id ? 'active' : ''}"
                 onclick="selectFriend(${friend.id})">
                <h3>${escapeHtml(friend.name)}</h3>
                ${friend.tags ? `<div class="tags">${escapeHtml(friend.tags)}</div>` : ''}
                <div class="last-contact">${lastContactText}</div>
            </div>
        `;
    }).join('');
}

function renderFriendDetails() {
    if (!currentFriend) return;

    const tags = currentFriend.tags ? currentFriend.tags.split(',').map(t => t.trim()) : [];
    const lastContact = currentFriend.last_contact || currentFriend.last_interaction;

    detailView.innerHTML = `
        <div class="friend-details active">
            <div class="friend-header">
                <div class="friend-info">
                    <h2>${escapeHtml(currentFriend.name)}</h2>
                    ${lastContact ? `<p style="color: #666;">Last contact: ${formatDate(lastContact)}</p>` : ''}
                </div>
                <div class="friend-actions">
                    <button class="btn btn-secondary btn-small" onclick="openFriendModal(${currentFriend.id})">Edit</button>
                    <button class="btn btn-danger btn-small" onclick="deleteFriend(${currentFriend.id})">Delete</button>
                </div>
            </div>

            <div class="info-grid">
                <div class="info-item">
                    <label>Email</label>
                    <div class="value">${currentFriend.email || 'Not provided'}</div>
                </div>
                <div class="info-item">
                    <label>Phone</label>
                    <div class="value">${currentFriend.phone || 'Not provided'}</div>
                </div>
                <div class="info-item">
                    <label>Birthday</label>
                    <div class="value">${currentFriend.birthday ? formatDate(currentFriend.birthday) : 'Not provided'}</div>
                </div>
                <div class="info-item">
                    <label>Tags</label>
                    <div class="tags-display">
                        ${tags.length > 0 ? tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('') : '<span class="value">No tags</span>'}
                    </div>
                </div>
            </div>

            ${currentFriend.notes ? `
                <div class="info-item">
                    <label>Notes</label>
                    <div class="value">${escapeHtml(currentFriend.notes)}</div>
                </div>
            ` : ''}

            <div class="section">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <h3>Interactions</h3>
                    <button class="btn btn-primary btn-small" onclick="openInteractionModal(${currentFriend.id})">Log Interaction</button>
                </div>
                <div class="interactions-list">
                    ${currentInteractions.length > 0 ? currentInteractions.map(interaction => `
                        <div class="interaction-item">
                            <div class="interaction-header">
                                <span class="interaction-type">${escapeHtml(interaction.type)}</span>
                                <span class="interaction-date">${formatDateTime(interaction.date)}</span>
                            </div>
                            ${interaction.notes ? `<div class="interaction-notes">${escapeHtml(interaction.notes)}</div>` : ''}
                        </div>
                    `).join('') : '<p style="color: #999;">No interactions logged yet</p>'}
                </div>
            </div>
        </div>
    `;
}

// Modal Functions
function openFriendModal(friendId = null) {
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('friendForm');
    form.reset();

    if (friendId) {
        const friend = friends.find(f => f.id === friendId);
        modalTitle.textContent = 'Edit Friend';
        document.getElementById('friendId').value = friend.id;
        document.getElementById('friendName').value = friend.name;
        document.getElementById('friendEmail').value = friend.email || '';
        document.getElementById('friendPhone').value = friend.phone || '';
        document.getElementById('friendBirthday').value = friend.birthday || '';
        document.getElementById('friendTags').value = friend.tags || '';
        document.getElementById('friendNotes').value = friend.notes || '';
    } else {
        modalTitle.textContent = 'Add Friend';
        document.getElementById('friendId').value = '';
    }

    friendModal.classList.add('active');
}

function closeFriendModal() {
    friendModal.classList.remove('active');
}

function openInteractionModal(friendId) {
    document.getElementById('interactionForm').reset();
    document.getElementById('interactionFriendId').value = friendId;

    // Set current date/time
    const now = new Date();
    const datetime = now.toISOString().slice(0, 16);
    document.getElementById('interactionDate').value = datetime;

    interactionModal.classList.add('active');
}

function closeInteractionModalFunc() {
    interactionModal.classList.remove('active');
}

// Form Handlers
function handleFriendSubmit(e) {
    e.preventDefault();

    const friendData = {
        name: document.getElementById('friendName').value,
        email: document.getElementById('friendEmail').value,
        phone: document.getElementById('friendPhone').value,
        birthday: document.getElementById('friendBirthday').value,
        tags: document.getElementById('friendTags').value,
        notes: document.getElementById('friendNotes').value
    };

    saveFriend(friendData);
}

function handleInteractionSubmit(e) {
    e.preventDefault();

    const interactionData = {
        friend_id: parseInt(document.getElementById('interactionFriendId').value),
        type: document.getElementById('interactionType').value,
        notes: document.getElementById('interactionNotes').value,
        date: document.getElementById('interactionDate').value || new Date().toISOString()
    };

    saveInteraction(interactionData);
}

// Selection
function selectFriend(friendId) {
    currentFriend = friends.find(f => f.id === friendId);
    if (currentFriend) {
        loadInteractions(friendId);
        renderFriendsList();
    }
}

// Utility Functions
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatDateTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
