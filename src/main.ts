import { Event } from './models/Event.js';
import { User } from './models/User.js';
import { Registration } from './models/Registration.js';

// Thèmes
type Theme = 'light' | 'dark';

const themes: Record<Theme, { [key: string]: string }> = {
  light: {
    '--primary': '#4a90e2',
    '--primary-dark': '#357abd',
    '--secondary': '#7dd3fc',
    '--bg': '#ffffff',
    '--bg-alt': '#f8fafc',
    '--text': '#1e293b',
    '--text-muted': '#64748b',
    '--border': '#e2e8f0',
    '--shadow': '0 4px 6px -1px rgba(74, 144, 226, 0.1)',
    '--shadow-lg': '0 10px 15px -3px rgba(74, 144, 226, 0.15)',
    '--footer-bg': '#1e293b',
    '--footer-text': 'white',
  },
  dark: {
    '--primary': '#60a5fa',
    '--primary-dark': '#3b82f6',
    '--secondary': '#93c5fd',
    '--bg': '#1e293b',
    '--bg-alt': '#334155',
    '--text': '#f1f5f9',
    '--text-muted': '#94a3b8',
    '--border': '#475569',
    '--shadow': '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
    '--shadow-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
    '--footer-bg': '#0f172a',
    '--footer-text': '#f1f5f9',
  }
};

let currentTheme: Theme = (localStorage.getItem('theme') as Theme) || 'light';

// Stockage en mémoire
export const events: Event[] = [];
export const users: User[] = [];
export const registrations: Registration[] = [];

// Éléments DOM
const eventForm = document.getElementById('event-form') as HTMLFormElement;
const userForm = document.getElementById('user-form') as HTMLFormElement;
const eventsList = document.getElementById('events-list') as HTMLDivElement;
const eventsCount = document.getElementById('events-count') as HTMLParagraphElement;
const filterCategory = document.getElementById('filter-category') as HTMLSelectElement;
const filterDateMin = document.getElementById('filter-date-min') as HTMLInputElement;
const filterDateMax = document.getElementById('filter-date-max') as HTMLInputElement;
const resetFiltersBtn = document.getElementById('reset-filters') as HTMLButtonElement;
const eventModal = document.getElementById('event-modal') as HTMLDivElement;
const modalClose = document.getElementById('modal-close') as HTMLButtonElement;
const modalBody = document.getElementById('modal-body') as HTMLDivElement;
const alertsContainer = document.getElementById('alerts') as HTMLDivElement;
const sidebarToggle = document.getElementById('sidebar-toggle') as HTMLButtonElement;
const sidebar = document.getElementById('sidebar') as HTMLElement;
const sidebarOverlay = document.getElementById('sidebar-overlay') as HTMLDivElement;
const navLinks = document.querySelectorAll('.nav-link') as NodeListOf<HTMLAnchorElement>;
const themeToggle = document.getElementById('theme-toggle') as HTMLButtonElement;

// État de filtrage
let currentFilters = {
  category: '',
  dateMin: '',
  dateMax: ''
};

let currentEditEventId: string | null = null;

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  initializeEventListeners();
  renderEvents();
});

function initializeEventListeners(): void {
  eventForm?.addEventListener('submit', handleCreateEvent);
  userForm?.addEventListener('submit', handleCreateUser);
  filterCategory?.addEventListener('change', handleFilterChange);
  filterDateMin?.addEventListener('change', handleFilterChange);
  filterDateMax?.addEventListener('change', handleFilterChange);
  resetFiltersBtn?.addEventListener('click', resetFilters);
  sidebarToggle?.addEventListener('click', toggleSidebar);
  themeToggle?.addEventListener('click', toggleTheme);
  modalClose?.addEventListener('click', closeModal);
  eventModal?.addEventListener('click', (e) => {
    if (e.target === eventModal) closeModal();
  });
  
  // Navigation avec mise à jour de l'état actif
  navLinks.forEach(link => {
    link.addEventListener('click', (e: MouseEvent) => handleNavClick(e as PointerEvent));
  });
  
  // Mise à jour de l'état actif au scroll
  window.addEventListener('scroll', updateActiveNav);
  updateActiveNav();
  
  // Fermer la sidebar en cliquant sur l'overlay
  sidebarOverlay?.addEventListener('click', () => {
    sidebar?.classList.remove('active');
    sidebarOverlay?.classList.remove('active');
  });
}

// Création d'évènement
function handleCreateEvent(e: SubmitEvent): void {
  e.preventDefault();
  
  const title = (document.getElementById('event-title') as HTMLInputElement).value.trim();
  const description = (document.getElementById('event-description') as HTMLTextAreaElement).value.trim();
  const dateStr = (document.getElementById('event-date') as HTMLInputElement).value;
  const place = (document.getElementById('event-place') as HTMLInputElement).value.trim();
  const category = (document.getElementById('event-category') as HTMLSelectElement).value as Event['category'];
  const capacity = parseInt((document.getElementById('event-capacity') as HTMLInputElement).value);

  if (!title || !description || !dateStr || !place || !category || capacity < 1) {
    showAlert('Veuillez remplir tous les champs correctement.', 'error');
    return;
  }

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    showAlert('Date invalide.', 'error');
    return;
  }

  const newEvent = new Event(title, description, date, place, category, capacity);
  events.push(newEvent);
  
  eventForm.reset();
  showAlert(`Évènement "${title}" créé avec succès !`, 'success');
  renderEvents();
  
  // Scroll vers la liste
  document.getElementById('list')?.scrollIntoView({ behavior: 'smooth' });
}

// Création d'utilisateur (email unique)
function handleCreateUser(e: SubmitEvent): void {
  e.preventDefault();

  const name = (document.getElementById('user-name') as HTMLInputElement)?.value.trim();
  const email = (document.getElementById('user-email') as HTMLInputElement)?.value.trim().toLowerCase();

  if (!name || !email) {
    showAlert('Veuillez renseigner le nom et l’email.', 'error');
    return;
  }

  if (!User.isValidEmail(email)) {
    showAlert('Email invalide. Utilisez un email conforme (ex: nom@gmail.com).', 'error');
    return;
  }

  if (users.some(u => u.email === email)) {
    showAlert('Un utilisateur avec cet email existe déjà.', 'error');
    return;
  }

  const user = new User(name, email);
  users.push(user);

  userForm?.reset();
  showAlert(`Utilisateur "${name}" enregistré.`, 'success');
}

// Rendu des évènements
function renderEvents(): void {
  const filtered = getFilteredEvents();
  
  if (eventsCount) {
    eventsCount.textContent = `${filtered.length} évènement${filtered.length > 1 ? 's' : ''}`;
  }

  if (!eventsList) return;

  if (filtered.length === 0) {
    eventsList.innerHTML = '<p class="empty-state">Aucun évènement trouvé.</p>';
    return;
  }

  eventsList.innerHTML = filtered.map(event => {
    const registrationsCount = getRegistrationsForEvent(event.id).length;
    const seatsLeft = event.capacity - registrationsCount;
    const isFull = seatsLeft <= 0;
    const isPassed = event.isPassed();
    
    return `
      <div class="event-card ${isPassed ? 'passed' : ''} ${isFull ? 'full' : ''}">
        <div class="event-card-header">
          <h3>${escapeHtml(event.title)}</h3>
          <div class="event-badges">
            <span class="event-category badge-${event.category}">${event.category}</span>
            ${isPassed ? '<span class="badge-passed">Terminé</span>' : ''}
            ${isFull ? '<span class="badge-full">Complet</span>' : ''}
          </div>
        </div>
        <div class="event-card-body">
          <p class="event-description">${escapeHtml(event.description)}</p>
          <div class="event-info">
            <div class="info-item">
              <i class="fas fa-calendar"></i>
              <span>${formatDate(event.date)}</span>
            </div>
            <div class="info-item">
              <i class="fas fa-map-marker-alt"></i>
              <span>${escapeHtml(event.place)}</span>
            </div>
            <div class="info-item">
              <i class="fas fa-users"></i>
              <span>${seatsLeft} place${seatsLeft > 1 ? 's' : ''} restante${seatsLeft > 1 ? 's' : ''} / ${event.capacity}</span>
            </div>
          </div>
        </div>
        <div class="event-card-footer">
          <button class="btn-secondary" onclick="showEventDetail('${event.id}')">
            <i class="fas fa-info-circle"></i> Détail
          </button>
          ${!isPassed ? `
            <button class="btn-secondary" onclick="editEvent('${event.id}')">
              <i class="fas fa-pen"></i> Modifier
            </button>
          ` : ''}
          <button class="btn-primary" ${isPassed || isFull ? 'disabled' : ''} onclick="showEventDetail('${event.id}', true)">
            <i class="fas fa-user-plus"></i> Participer
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Filtrage
function handleFilterChange(): void {
  currentFilters.category = filterCategory?.value || '';
  currentFilters.dateMin = filterDateMin?.value || '';
  currentFilters.dateMax = filterDateMax?.value || '';
  renderEvents();
}

function resetFilters(): void {
  currentFilters = { category: '', dateMin: '', dateMax: '' };
  if (filterCategory) filterCategory.value = '';
  if (filterDateMin) filterDateMin.value = '';
  if (filterDateMax) filterDateMax.value = '';
  renderEvents();
}

function getFilteredEvents(): Event[] {
  return events.filter(event => {
    if (currentFilters.category && event.category !== currentFilters.category) {
      return false;
    }
    if (currentFilters.dateMin) {
      const minDate = new Date(currentFilters.dateMin);
      minDate.setHours(0, 0, 0, 0);
      if (event.date < minDate) return false;
    }
    if (currentFilters.dateMax) {
      const maxDate = new Date(currentFilters.dateMax);
      maxDate.setHours(23, 59, 59, 999);
      if (event.date > maxDate) return false;
    }
    return true;
  });
}

// Détail d'un évènement
(window as any).showEventDetail = function(eventId: string, showRegistrationForm: boolean = false): void {
  const event = getEventById(eventId);
  if (!event) {
    showAlert('Évènement introuvable.', 'error');
    return;
  }

  const eventRegistrations = getRegistrationsForEvent(eventId);
  const seatsLeft = event.capacity - eventRegistrations.length;
  const isFull = seatsLeft <= 0;
  const isPassed = event.isPassed();

  modalBody.innerHTML = `
    <div class="event-detail">
      <h2>${escapeHtml(event.title)}</h2>
      <div class="detail-meta">
        <span class="badge-${event.category}">${event.category}</span>
        ${isPassed ? '<span class="badge-passed">Terminé</span>' : ''}
        ${isFull ? '<span class="badge-full">Complet</span>' : ''}
      </div>
      <div class="detail-content">
        <p><strong>Description :</strong></p>
        <p>${escapeHtml(event.description)}</p>
        <div class="detail-info-grid">
          <div class="detail-info-item">
            <i class="fas fa-calendar"></i>
            <div>
              <strong>Date et heure</strong>
              <p>${formatDate(event.date)}</p>
            </div>
          </div>
          <div class="detail-info-item">
            <i class="fas fa-map-marker-alt"></i>
            <div>
              <strong>Lieu</strong>
              <p>${escapeHtml(event.place)}</p>
            </div>
          </div>
          <div class="detail-info-item">
            <i class="fas fa-users"></i>
            <div>
              <strong>Capacité</strong>
              <p>${seatsLeft} place${seatsLeft > 1 ? 's' : ''} restante${seatsLeft > 1 ? 's' : ''} / ${event.capacity}</p>
            </div>
          </div>
        </div>
        ${eventRegistrations.length > 0 ? `
          <div class="registrations-list">
            <h3>Inscrits (${eventRegistrations.length})</h3>
            <ul>
              ${eventRegistrations.map(reg => {
                const user = getUserById(reg.userId);
                return user ? `<li>${escapeHtml(user.name)} (${escapeHtml(user.email)})</li>` : '';
              }).join('')}
            </ul>
          </div>
        ` : '<p class="muted">Aucun inscrit pour le moment.</p>'}
      </div>
      ${showRegistrationForm && !isPassed && !isFull ? `
        <div class="registration-form-section">
          <h3>S'inscrire à cet évènement</h3>
          <form id="registration-form" class="form-grid">
            <label>
              Nom complet
              <input type="text" id="reg-name" required />
            </label>
            <label>
              Email institutionnel
              <input type="email" id="reg-email" required placeholder="exemple nom@gmail.com" />
            </label>
            <button type="submit" class="btn-primary">S'inscrire</button>
          </form>
        </div>
      ` : ''}
    </div>
  `;

  const registrationForm = document.getElementById('registration-form') as HTMLFormElement;
  if (registrationForm) {
    registrationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleRegistration(eventId);
    });
  }

  eventModal.setAttribute('aria-hidden', 'false');
  eventModal.classList.add('active');
  document.body.style.overflow = 'hidden';
};

// Ouverture du formulaire d'édition d'un évènement
(window as any).editEvent = function(eventId: string): void {
  const event = getEventById(eventId);
  if (!event) {
    showAlert('Évènement introuvable.', 'error');
    return;
  }
  if (event.isPassed()) {
    showAlert('Impossible de modifier un évènement passé.', 'error');
    return;
  }

  currentEditEventId = eventId;
  showEditForm(event);

  eventModal.setAttribute('aria-hidden', 'false');
  eventModal.classList.add('active');
  document.body.style.overflow = 'hidden';
};

function showEditForm(event: Event): void {
  modalBody.innerHTML = `
    <div class="event-detail">
      <h2>Modifier l'évènement</h2>
      <form id="edit-event-form" class="form-grid">
        <label>Intitulé
          <input type="text" id="edit-title" value="${escapeHtml(event.title)}" required />
        </label>
        <label>Description
          <textarea id="edit-description" rows="3" required>${escapeHtml(event.description)}</textarea>
        </label>
        <label>Date et heure
          <input type="datetime-local" id="edit-date" value="${toLocalDateTimeValue(event.date)}" required />
        </label>
        <label>Lieu
          <input type="text" id="edit-place" value="${escapeHtml(event.place)}" required />
        </label>
        <label>Catégorie
          <select id="edit-category" required>
            <option value="conférence" ${event.category === 'conférence' ? 'selected' : ''}>Conférence</option>
            <option value="sport" ${event.category === 'sport' ? 'selected' : ''}>Sport</option>
            <option value="atelier" ${event.category === 'atelier' ? 'selected' : ''}>Atelier</option>
            <option value="autre" ${event.category === 'autre' ? 'selected' : ''}>Autre</option>
          </select>
        </label>
        <label>Capacité (places)
          <input type="number" id="edit-capacity" min="1" value="${event.capacity}" required />
        </label>
        <button type="submit" class="btn-primary">Enregistrer</button>
        <button type="button" class="btn-secondary" onclick="cancelEdit()">Annuler</button>
      </form>
    </div>
  `;

  const editForm = document.getElementById('edit-event-form') as HTMLFormElement | null;
  editForm?.addEventListener('submit', handleEditEvent);
};

function handleEditEvent(e: SubmitEvent): void {
  e.preventDefault();
  if (!currentEditEventId) return;

  const event = getEventById(currentEditEventId);
  if (!event) {
    showAlert('Évènement introuvable.', 'error');
    return;
  }

  const title = (document.getElementById('edit-title') as HTMLInputElement)?.value.trim();
  const description = (document.getElementById('edit-description') as HTMLTextAreaElement)?.value.trim();
  const dateStr = (document.getElementById('edit-date') as HTMLInputElement)?.value;
  const place = (document.getElementById('edit-place') as HTMLInputElement)?.value.trim();
  const category = (document.getElementById('edit-category') as HTMLSelectElement)?.value as Event['category'];
  const capacity = parseInt((document.getElementById('edit-capacity') as HTMLInputElement)?.value);

  if (!title || !description || !dateStr || !place || !category || capacity < 1) {
    showAlert('Veuillez remplir tous les champs correctement.', 'error');
    return;
  }

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    showAlert('Date invalide.', 'error');
    return;
  }

  const currentRegistrations = getRegistrationsForEvent(event.id).length;
  if (capacity < currentRegistrations) {
    showAlert(`Capacité trop basse. Inscrits actuels : ${currentRegistrations}.`, 'error');
    return;
  }

  event.title = title;
  event.description = description;
  event.date = date;
  event.place = place;
  event.category = category;
  event.capacity = capacity;

  showAlert('Évènement mis à jour.', 'success');
  currentEditEventId = null;
  closeModal();
  renderEvents();
}
function closeModal(): void {
  eventModal.setAttribute('aria-hidden', 'true');
  eventModal.classList.remove('active');
  document.body.style.overflow = '';
}

function cancelEdit(): void {
  currentEditEventId = null;
  closeModal();
}

// Inscription
function handleRegistration(eventId: string): void {
  const nameInput = document.getElementById('reg-name') as HTMLInputElement;
  const emailInput = document.getElementById('reg-email') as HTMLInputElement;
  
  const name = nameInput?.value.trim();
  const email = emailInput?.value.trim();

  if (!name || !email) {
    showAlert('Veuillez remplir tous les champs.', 'error');
    return;
  }

  if (!User.isValidEmail(email)) {
    showAlert('Email invalide. Utilisez un email conforme (ex: nom@gmail.com).', 'error');
    return;
  }

  const event = getEventById(eventId);
  if (!event) {
    showAlert('Évènement introuvable.', 'error');
    return;
  }

  if (event.isPassed()) {
    showAlert('Impossible de s\'inscrire à un évènement passé.', 'error');
    return;
  }

  const eventRegistrations = getRegistrationsForEvent(eventId);
  if (eventRegistrations.length >= event.capacity) {
    showAlert('L\'évènement est complet.', 'error');
    return;
  }

  // Vérifier que l'utilisateur existe
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    showAlert('Utilisateur introuvable. Veuillez d\'abord créer un compte utilisateur avec cet email.', 'error');
    return;
  }

  // Vérifier que le nom correspond
  if (user.name.toLowerCase() !== name.toLowerCase()) {
    showAlert('Le nom fourni ne correspond pas à celui enregistré pour cet email.', 'error');
    return;
  }

  // Vérifier si déjà inscrit
  if (isUserRegistered(eventId, user.id)) {
    showAlert('Vous êtes déjà inscrit à cet évènement.', 'error');
    return;
  }

  // Créer l'inscription
  const registration = new Registration(eventId, user.id);
  registrations.push(registration);

  showAlert(`Inscription réussie ! Bienvenue ${name}.`, 'success');
  closeModal();
  renderEvents();
}

// Fonctions utilitaires
function getEventById(id: string): Event | undefined {
  return events.find(e => e.id === id);
}

function getUserById(id: string): User | undefined {
  return users.find(u => u.id === id);
}

function getRegistrationsForEvent(eventId: string): Registration[] {
  return registrations.filter(r => r.eventId === eventId);
}

function isUserRegistered(eventId: string, userId: string): boolean {
  return registrations.some(r => r.eventId === eventId && r.userId === userId);
}

function formatDate(date: Date): string {
  return date.toLocaleString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function toLocalDateTimeValue(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function toggleSidebar(): void {
  sidebar?.classList.toggle('active');
  sidebarOverlay?.classList.toggle('active');
}

function handleNavClick(e: PointerEvent): void {
  e.preventDefault();
  const link = (e.currentTarget as HTMLElement).closest('a');
  if (!link) return;
  const section = link.getAttribute('data-section');
  const href = link.getAttribute('href');
  
  if (section && href) {
    // Mettre à jour l'état actif
    navLinks.forEach(nav => nav.classList.remove('active'));
    link.classList.add('active');
    
    // Scroll vers la section
    const targetElement = document.querySelector(href);
    if (targetElement) {
      const headerOffset = 80;
      const elementPosition = (targetElement as HTMLElement).offsetTop;
      const offsetPosition = elementPosition - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
    
    // Fermer la sidebar sur mobile après clic
    if (window.innerWidth <= 768) {
      sidebar?.classList.remove('active');
      sidebarOverlay?.classList.remove('active');
    }
  }
}

function updateActiveNav(): void {
  const sections = ['home', 'create', 'users', 'filters', 'list'];
  const scrollPosition = window.scrollY + 200;
  
  sections.forEach(section => {
    const element = document.getElementById(section);
    if (element) {
      const top = element.offsetTop;
      const bottom = top + element.offsetHeight;
      
      if (scrollPosition >= top && scrollPosition < bottom) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('data-section') === section) {
            link.classList.add('active');
          }
        });
      }
    }
  });
}

function showAlert(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
  if (!alertsContainer) return;
  
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.innerHTML = `
    <span>${escapeHtml(message)}</span>
    <button class="alert-close" onclick="this.parentElement.remove()">
      <i class="fas fa-times"></i>
    </button>
  `;
  
  alertsContainer.appendChild(alert);
  
  // Auto-suppression après 5 secondes
  setTimeout(() => {
    if (alert.parentElement) {
      alert.remove();
    }
  }, 5000);
}

// Fonctions de thème
function applyTheme(): void {
  const theme = themes[currentTheme];
  Object.keys(theme).forEach(key => {
    document.documentElement.style.setProperty(key, theme[key]);
  });
  updateThemeIcon();
}

function toggleTheme(): void {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  localStorage.setItem('theme', currentTheme);
  applyTheme();
}

function updateThemeIcon(): void {
  const icon = themeToggle?.querySelector('i');
  if (icon) {
    icon.className = currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
  }
}

