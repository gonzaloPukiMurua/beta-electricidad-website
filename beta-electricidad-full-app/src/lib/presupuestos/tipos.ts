// Presupuesto cerrado desde la web (tabla presupuestos_web). Los renglones los
// arma la base: nombre, bulto y precio no vienen del navegador.
export type Renglon = {
  codigo: number;
  nombre: string;
  cant: number;               // bultos si tiene bulto, si no, unidades del ERP
  bulto: string | null;
  bulto_cantidad: number | null;
  unidad: string;
  cant_erp: number;           // cantidad para cargar en el ERP
  precio: number | null;      // por unidad del ERP
  subtotal: number | null;
};

export type PresupuestoWeb = {
  id: number;
  items: Renglon[];
  total: number | null;
  notas: string | null;
  estado: "enviado" | "respondido" | "vendido" | "perdido";
  creado_en: string;
};

// Lo que el cliente recibe y lo que el negocio promete al cerrar.
export const PROMESA_PRESUPUESTO =
  "Te respondemos por WhatsApp o email con la confirmación de stock y el presupuesto formal.";
