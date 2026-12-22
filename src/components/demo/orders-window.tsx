import { DemoWindow } from "./window";

const orders = [
  { from: "WhatsApp", what: "20 de cutii, livrare la Brăila", who: "Ana", when: "azi" },
  { from: "Email", what: "Ofertă pentru birou nou", who: "Mihai", when: "mâine" },
  { from: "Telefon", what: "Schimbă adresa de livrare", who: "Ana", when: "azi" },
];

export function OrdersWindow() {
  return (
    <DemoWindow title="Comenzi" label="Exemplu de aplicație care strânge comenzile într-un loc">
      <ul className="divide-y divide-grey-200 px-4 sm:px-6">
        {orders.map((order) => (
          <li key={order.what} className="grid gap-x-4 gap-y-1 py-4 sm:grid-cols-[1fr_auto]">
            <span className="font-semibold">{order.what}</span>
            <span className="row-start-1 justify-self-start rounded-sm bg-mint px-2 py-0.5 text-sm sm:row-start-auto">
              {order.from}
            </span>
            <span className="text-sm text-grey-700 sm:col-span-2">
              Se ocupă {order.who}, termen {order.when}
            </span>
          </li>
        ))}
      </ul>
      <p className="border-t border-grey-200 bg-grey-100 px-4 py-3 text-sm sm:px-6">
        Nicio comandă fără responsabil
      </p>
    </DemoWindow>
  );
}
