import { parseAction, canTransfer, type Privacy, type RoomAction } from '../../domain/voiceRooms/ownership.js';

interface OwnedRoom {
  id: string;
  maximum: number;
  canEdit: boolean;
  canAccess: boolean;
  synchronized: boolean;
  mode: Privacy;
  people: { id: string }[];
}

interface Ports {
  alreadyOwns(id: string): Promise<boolean>;
  present(id: string): boolean;
  apply(command: RoomAction): Promise<void>;
}

export async function manageRoom(room: OwnedRoom | undefined, actor: string, input: Record<string, unknown>, ports: Ports) {
  if (!room || input?.channelId !== room.id)
    return { status: 403, message: 'Solo puedes gestionar tu propia sala temporal activa.' };
  const command = parseAction(input, room.maximum);
  if (!command) return { status: 400, message: 'Revisa los datos de la sala.' };
  if (command.action === 'edit' && !room.canEdit)
    return { status: 403, message: 'Magelina necesita Gestionar canales.' };
  if (command.action === 'access' && !room.canAccess)
    return { status: 403, message: 'Revisa los permisos de Magelina y la sincronización con la categoría.' };
  if (command.action === 'transfer') {
    const target = command.memberId;
    if (!room.synchronized || !canTransfer(room.mode, target, actor, room.people.map(p => p.id),
      await ports.alreadyOwns(target)) || !ports.present(target))
      return { status: 409, message: 'Abre la sala y elige una persona conectada sin otra sala propia.' };
  }
  await ports.apply(command);
  return null;
}
