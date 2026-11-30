# Ameren Power Smart Pricing

Stündliche Strompreise in Echtzeit von Ameren Illinois (Power Smart Pricing).

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Ameren Power Smart Pricing** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration**. Kein Konto und kein API-Schlüssel nötig: Die Integration liest die öffentlichen Preise von Ameren Illinois (nur USA).

- **Schwelle für niedrigen / hohen Preis** ($/kWh): unter der niedrigen Schwelle ist das Niveau _niedrig_, ab der hohen _hoch_, dazwischen _normal_ (Standard 0,04 und 0,12).
- **Aktualisierungsintervall**: wie oft die Preise gelesen werden (Standard 300 s).
- Schaltfläche **Verbindung testen**: liest die Preise sofort.

## Verwendung

Fügen Sie das Gerät **Ameren Power Smart Pricing** im Tab Erkennung hinzu. Es hat vier Sensoren in $/kWh: aktueller Preis, Preis der nächsten Stunde, Durchschnitt und Maximum des Tages. Die Preise sind stündlich, in Central Time, und sind Energiepreise **ohne Lieferkosten**. Ameren veröffentlicht die Preise des Folgetags nachmittags: gegen 23 Uhr kann der Preis der nächsten Stunde fehlen, und eine Stunde ohne Preis wird übersprungen (nie als 0 veröffentlicht).

## Szenen und Dashboards

- **Auslöser „Preisniveau geändert“**: wird ausgelöst, wenn das Niveau zwischen niedrig, normal und hoch wechselt (nicht beim ersten Lesen). Filter nach neuem Niveau; Variablen: `level`, `price`, `next_price`.
- **Aktion „Preise aktualisieren“**: liest die Preise sofort; Ausgaben: `current_price`, `next_price`, `level`.
- **Widget „Strompreis“**: Preis jetzt und nächste Stunde, Niveau, Tagesdurchschnitt und -maximum, mit Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-ameren-power-smart-pricing/issues).
