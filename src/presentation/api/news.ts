// Newest first. Keep published IDs stable for the dashboard's read marker.
export const news = [
  {
    id: 'my-voice-room',
    category: 'Voz',
    title: 'Tu sala de voz, a tu manera',
    body: 'Entra en el canal de creación y abre Música → Mi sala en tu servidor. Cambia el nombre y el aforo, restringe el acceso o permite la entrada a invitados por ID.',
    detail: 'Puedes transferir una sala abierta a alguien que esté dentro y no tenga otra. No necesitas un rol administrativo. Los cambios de privacidad requieren permisos del bot.',
  },
  {
    id: 'temporary-voice-rooms',
    category: 'Voz',
    title: 'Entra en un canal y abre tu propia sala de voz',
    body: 'En Mis servidores → Configuración → Salas de voz temporales, el propietario puede elegir un canal de entrada y un límite de personas. Al entrar, Magelina te lleva a tu sala o reutiliza la que ya tienes.',
    detail: 'Las salas comparten los permisos de la categoría. Cuando llevan un minuto vacías, Magelina las retira. Desactivar la función detiene las nuevas salas sin interrumpir conversaciones.',
  },
  {
    id: 'member-welcome',
    category: 'Comunidad',
    title: 'Recibe a los nuevos miembros con un saludo personalizado',
    body: 'En Mis servidores → Configuración → Bienvenidas, elige un canal y escribe el saludo. Puedes incluir una mención, el nombre del servidor y el número de miembros.',
    detail: 'Revisa la vista previa y guarda la bienvenida. Solo se enviará a partir de los próximos ingresos de personas, sin saludar a otros bots.',
  },
  {
    id: 'music-member-requests',
    category: 'Música',
    title: 'Pide canciones sin un rol especial',
    body: 'El propietario puede activar «Todos los miembros» en Permisos internos → Solicitar canciones. Cuando Magelina esté conectada, entra en su canal de voz y agrega una canción desde Música.',
    detail: 'La opción empieza desactivada en cada servidor. El control general del reproductor sigue reservado a quienes ya lo tienen.',
  },
  {
    id: 'news-launch',
    category: 'Dashboard',
    title: 'Las novedades de Magelina, en un solo lugar',
    body: 'Aquí encontrarás las nuevas funciones y los pasos para empezar a usarlas. El indicador del menú te avisará cuando haya una publicación nueva.',
    detail: 'La lectura se guarda por cuenta en este navegador.',
  },
] as const;
