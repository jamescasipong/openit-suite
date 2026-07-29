type DeviceStatus = 'assigned' | 'surrendered' | 'available' | 'inactive'

interface Device {
    id: string;
    name: string;
    type: string;
    status: DeviceStatus;
    serialNumber: string | null;
    createdAt: Date;
    updatedAt: Date | null;
    tenantId: string;
}

type CreateDevice= Omit<Device, 'id' | 'createdAt' | 'updatedAt'>;

type UpdateDevice = Partial<CreateDevice>;

export type { Device, CreateDevice, UpdateDevice, DeviceStatus };