import { DemoWindow } from "./window";

export function AnswerWindow() {
  return (
    <DemoWindow title="Căutare" label="Exemplu de răspuns care citează site-ul unei firme">
      <div className="p-4 sm:p-6">
        <p className="rounded-md border border-grey-500 px-4 py-3">
          Cât durează montajul unei uși?
        </p>
        <p className="mt-5 text-lg">
          Depinde de tocul vechi și de perete. Firma măsoară întâi, apoi îți spune termenul.
        </p>
        <div className="mt-5 border-l-4 border-brand pl-4">
          <p className="text-sm text-grey-700">Sursa: numele-firmei-tale.ro</p>
          <p className="font-display text-xl leading-tight font-semibold text-brand">
            Cum decurge montajul, pas cu pas
          </p>
        </div>
      </div>
    </DemoWindow>
  );
}
