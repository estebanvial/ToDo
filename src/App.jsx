import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Plus, 
  Moon, 
  Sun, 
  Download, 
  Upload,
  CheckCircle2,
  Circle,
  Trash2,
  Filter,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek } from 'date-fns';
import { fr } from 'date-fns/locale';

// Fonction pour vérifier si une date est un jour férié en France
const isFrenchHoliday = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 0-11 => 1-12
  const day = date.getDate();
  
  // Jours fériés fixes
  const fixedHolidays = [
    { month: 1, day: 1, name: 'Jour de l\'an' },
    { month: 5, day: 1, name: 'Fête du travail' },
    { month: 5, day: 8, name: 'Victoire 1945' },
    { month: 7, day: 14, name: 'Fête nationale' },
    { month: 8, day: 15, name: 'Assomption' },
    { month: 11, day: 1, name: 'Toussaint' },
    { month: 11, day: 11, name: 'Armistice 1918' },
    { month: 12, day: 25, name: 'Noël' },
  ];
  
  // Vérifier les jours fériés fixes
  const fixedHoliday = fixedHolidays.find(h => h.month === month && h.day === day);
  if (fixedHoliday) return fixedHoliday.name;
  
  // Jours fériés mobiles (Pâques, Ascension, Pentecôte)
  // Algorithme de Gauss pour calculer Pâques
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const easterMonth = Math.floor((h + l - 7 * m + 114) / 31);
  const easterDay = ((h + l - 7 * m + 114) % 31) + 1;
  
  const easter = new Date(year, easterMonth - 1, easterDay);
  const easterMonday = new Date(easter);
  easterMonday.setDate(easter.getDate() + 1);
  
  const ascension = new Date(easter);
  ascension.setDate(easter.getDate() + 39);
  
  const pentecostMonday = new Date(easter);
  pentecostMonday.setDate(easter.getDate() + 50);
  
  // Vérifier si la date correspond à un jour férié mobile
  if (date.getMonth() === easterMonday.getMonth() && date.getDate() === easterMonday.getDate()) {
    return 'Lundi de Pâques';
  }
  if (date.getMonth() === ascension.getMonth() && date.getDate() === ascension.getDate()) {
    return 'Ascension';
  }
  if (date.getMonth() === pentecostMonday.getMonth() && date.getDate() === pentecostMonday.getDate()) {
    return 'Lundi de Pentecôte';
  }
  
  return null;
};

// Catégories prédéfinies avec couleurs élégantes
const CATEGORIES = [
  { id: 'travail', name: 'Travail', color: 'from-royal-500 to-royal-700', border: 'border-royal-500', bg: 'bg-royal-500/10' },
  { id: 'personnel', name: 'Personnel', color: 'from-purple-500 to-purple-700', border: 'border-purple-500', bg: 'bg-purple-500/10' },
  { id: 'urgent', name: 'Urgent', color: 'from-red-500 to-red-700', border: 'border-red-500', bg: 'bg-red-500/10' },
  { id: 'projet', name: 'Projet', color: 'from-emerald-500 to-emerald-700', border: 'border-emerald-500', bg: 'bg-emerald-500/10' },
  { id: 'reunion', name: 'Réunion', color: 'from-amber-500 to-amber-700', border: 'border-amber-500', bg: 'bg-amber-500/10' },
];

function App() {
  const [tasks, setTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', category: 'travail', notes: '' });
  const [filterCategory, setFilterCategory] = useState('all');
  const [showStats, setShowStats] = useState(false);

  // Charger les données du localStorage au démarrage
  useEffect(() => {
    const savedTasks = localStorage.getItem('elegant-tasks');
    if (savedTasks) {
      try {
        const parsed = JSON.parse(savedTasks);
        if (Array.isArray(parsed)) {
          setTasks(parsed);
        }
      } catch (error) {
        console.error('Erreur de chargement des tâches:', error);
      }
    }
  }, []);

  // Sauvegarder les données dans localStorage
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem('elegant-tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  // Gestion du mode clair/sombre
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.remove('light-mode');
    } else {
      document.documentElement.classList.add('light-mode');
    }
  }, [isDarkMode]);

  // Ajouter une tâche
  const addTask = () => {
    if (newTask.title.trim()) {
      const task = {
        id: Date.now(),
        ...newTask,
        date: format(selectedDate, 'yyyy-MM-dd'),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks([...tasks, task]);
      setNewTask({ title: '', category: 'travail', notes: '' });
      setShowAddTask(false);
    }
  };

  // Basculer l'état d'une tâche
  const toggleTask = (taskId) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  // Supprimer une tâche
  const deleteTask = (taskId) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };

  // Obtenir les tâches pour une date donnée
  const getTasksForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return tasks.filter(task => task.date === dateStr);
  };

  // Obtenir les tâches du jour sélectionné
  const selectedDateTasks = getTasksForDate(selectedDate).filter(task => 
    filterCategory === 'all' || task.category === filterCategory
  );

  // Générer les jours du calendrier (seulement les jours du mois actuel)
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Calculer le décalage pour le premier jour (0 = Lundi, 6 = Dimanche)
  const firstDayOfWeek = monthStart.getDay();
  const offset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  // Calculer les statistiques
  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length,
    thisMonth: tasks.filter(t => {
      const taskDate = new Date(t.date);
      return isSameMonth(taskDate, currentMonth);
    }).length,
  };

  // Export des données
  const exportData = () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taches-${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
  };

  // Import des données
  const importData = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          setTasks(imported);
        } catch (error) {
          alert('Erreur lors de l\'import des données');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <header className="mb-8 animate-slide-down">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold mb-2 text-gradient">
                Organisateur De Tâche by Volrock_
              </h1>
              <p className={`text-sm ${isDarkMode ? 'text-white/60' : 'text-midnight-600'}`}>
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowStats(!showStats)}
                className="btn-secondary !px-4 !py-2"
                title="Statistiques"
              >
                <BarChart3 size={20} />
              </button>
              
              <button
                onClick={exportData}
                className="btn-secondary !px-4 !py-2"
                title="Exporter"
              >
                <Download size={20} />
              </button>
              
              <label className="btn-secondary !px-4 !py-2 cursor-pointer" title="Importer">
                <Upload size={20} />
                <input
                  type="file"
                  accept=".json"
                  onChange={importData}
                  className="hidden"
                />
              </label>
              
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="btn-secondary !px-4 !py-2"
                title={isDarkMode ? 'Mode clair' : 'Mode sombre'}
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>

          {/* Statistiques */}
          {showStats && (
            <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-down ${isDarkMode ? 'glass-card' : 'glass-card-light'} p-6`}>
              <div className="text-center">
                <div className="text-3xl font-bold text-gradient-gold mb-1">{stats.total}</div>
                <div className={`text-sm ${isDarkMode ? 'text-white/60' : 'text-midnight-600'}`}>Total</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-emerald-400 mb-1">{stats.completed}</div>
                <div className={`text-sm ${isDarkMode ? 'text-white/60' : 'text-midnight-600'}`}>Complétées</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-royal-400 mb-1">{stats.pending}</div>
                <div className={`text-sm ${isDarkMode ? 'text-white/60' : 'text-midnight-600'}`}>En cours</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-400 mb-1">{stats.thisMonth}</div>
                <div className={`text-sm ${isDarkMode ? 'text-white/60' : 'text-midnight-600'}`}>Ce mois</div>
              </div>
            </div>
          )}
        </header>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendrier */}
          <div className={`lg:col-span-2 ${isDarkMode ? 'glass-card' : 'glass-card-light'} p-6 animate-scale-in`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-2xl font-semibold">
                {format(currentMonth, 'MMMM yyyy', { locale: fr })}
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
                  className="btn-secondary !px-3 !py-1 text-sm"
                >
                  ←
                </button>
                <button
                  onClick={() => setCurrentMonth(new Date())}
                  className="btn-secondary !px-3 !py-1 text-sm"
                >
                  Aujourd'hui
                </button>
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
                  className="btn-secondary !px-3 !py-1 text-sm"
                >
                  →
                </button>
              </div>
            </div>

            {/* Grille calendrier */}
            <div className="grid grid-cols-7 gap-2">
              {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
                <div key={day} className={`text-center text-sm font-medium py-2 ${isDarkMode ? 'text-white/60' : 'text-midnight-600'}`}>
                  {day}
                </div>
              ))}
              
              {/* Cases vides pour l'alignement */}
              {Array.from({ length: offset }).map((_, index) => (
                <div key={`empty-${index}`} />
              ))}
              
              {calendarDays.map((day, index) => {
                const dayTasks = getTasksForDate(day);
                const isSelected = isSameDay(day, selectedDate);
                const isToday = isSameDay(day, new Date());
                const holidayName = isFrenchHoliday(day);

                return (
                  <button
                    key={index}
                    onClick={() => setSelectedDate(day)}
                    className={`
                      relative aspect-square rounded-xl transition-all duration-300 p-2
                      ${isSelected ? 'bg-gradient-to-br from-royal-600 to-royal-700 shadow-lg scale-105' : ''}
                      ${!isSelected && isToday ? `${isDarkMode ? 'bg-white/10' : 'bg-royal-100'} ring-2 ring-royal-500/50` : ''}
                      ${!isSelected && !isToday && holidayName ? `${isDarkMode ? 'bg-red-500/20 ring-1 ring-red-500/30' : 'bg-red-100 ring-1 ring-red-300'}` : ''}
                      ${!isSelected && !isToday && !holidayName ? `${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-royal-50'}` : ''}
                    `}
                    title={holidayName || ''}
                  >
                    <div className="text-sm font-medium">
                      {format(day, 'd')}
                    </div>
                    {holidayName && (
                      <div className="absolute top-1 right-1">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      </div>
                    )}
                    {dayTasks.length > 0 && (
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                        {dayTasks.slice(0, 3).map((_, i) => (
                          <div
                            key={i}
                            className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-royal-500'}`}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Panel des tâches */}
          <div className={`${isDarkMode ? 'glass-card' : 'glass-card-light'} p-6 animate-slide-up`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-xl font-semibold">
                {format(selectedDate, 'd MMMM yyyy', { locale: fr })}
              </h2>
              <button
                onClick={() => setShowAddTask(true)}
                className="btn-primary !px-3 !py-2"
              >
                <Plus size={20} />
              </button>
            </div>

            {/* Filtres */}
            <div className="flex gap-2 mb-4 overflow-x-auto scrollbar-elegant pb-2">
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap
                  ${filterCategory === 'all' 
                    ? 'bg-gradient-to-r from-royal-600 to-royal-700 text-white' 
                    : `${isDarkMode ? 'bg-white/10 text-white/70' : 'bg-royal-100 text-midnight-700'}`
                  }`}
              >
                Tous
              </button>
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setFilterCategory(cat.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap
                    ${filterCategory === cat.id 
                      ? `bg-gradient-to-r ${cat.color} text-white` 
                      : `${cat.bg} ${cat.border} border ${isDarkMode ? 'text-white/70' : 'text-midnight-700'}`
                    }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Liste des tâches */}
            <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-elegant pr-2">
              {selectedDateTasks.length === 0 ? (
                <div className={`text-center py-8 ${isDarkMode ? 'text-white/40' : 'text-midnight-400'}`}>
                  <Calendar size={48} className="mx-auto mb-2 opacity-50" />
                  <p>Aucune tâche pour cette journée</p>
                </div>
              ) : (
                selectedDateTasks.map((task) => {
                  const category = CATEGORIES.find(c => c.id === task.category);
                  return (
                    <div
                      key={task.id}
                      className={`${isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-white hover:bg-royal-50/50'} 
                                  rounded-xl p-4 transition-all duration-300 border 
                                  ${isDarkMode ? 'border-white/10' : 'border-royal-200'}
                                  ${task.completed ? 'opacity-60' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleTask(task.id)}
                          className="task-checkbox mt-1"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className={`font-medium mb-1 ${task.completed ? 'line-through' : ''}`}>
                            {task.title}
                          </h3>
                          {task.notes && (
                            <p className={`text-sm mb-2 ${isDarkMode ? 'text-white/60' : 'text-midnight-600'}`}>
                              {task.notes}
                            </p>
                          )}
                          <span className={`category-badge ${category.bg} ${category.border} border`}>
                            {category.name}
                          </span>
                        </div>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className={`${isDarkMode ? 'text-white/40 hover:text-red-400' : 'text-midnight-400 hover:text-red-600'} 
                                      transition-colors`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Modal ajout de tâche */}
        {showAddTask && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className={`${isDarkMode ? 'glass-card' : 'glass-card-light'} p-6 max-w-md w-full animate-scale-in`}>
              <h3 className="font-display text-2xl font-semibold mb-4">Nouvelle tâche</h3>
              
              <input
                type="text"
                placeholder="Titre de la tâche"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="input-elegant w-full mb-4"
                autoFocus
              />

              <textarea
                placeholder="Notes (optionnel)"
                value={newTask.notes}
                onChange={(e) => setNewTask({ ...newTask, notes: e.target.value })}
                className="input-elegant w-full mb-4 resize-none"
                rows="3"
              />

              <div className="mb-6">
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-white/70' : 'text-midnight-700'}`}>
                  Catégorie
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setNewTask({ ...newTask, category: cat.id })}
                      className={`px-4 py-2 rounded-xl font-medium transition-all
                        ${newTask.category === cat.id 
                          ? `bg-gradient-to-r ${cat.color} text-white shadow-lg` 
                          : `${cat.bg} ${cat.border} border ${isDarkMode ? 'text-white/70' : 'text-midnight-700'}`
                        }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={addTask}
                  className="btn-primary flex-1"
                >
                  Ajouter
                </button>
                <button
                  onClick={() => {
                    setShowAddTask(false);
                    setNewTask({ title: '', category: 'travail', notes: '' });
                  }}
                  className="btn-secondary flex-1"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;