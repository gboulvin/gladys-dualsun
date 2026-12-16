# DualSun

Überwachen Sie Ihre DualSun-Hybridmodule (Strom und Warmwasser) über die DualSun-Cloud.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **DualSun** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Reiter **Konfiguration**, geben Sie E-Mail und Passwort Ihres DualSun-Kontos ein und nutzen Sie **Verbindung testen**. Das Aktualisierungsintervall beträgt standardmäßig 5 Minuten (mindestens 1 Minute). Transport: nur Cloud, kein lokaler Zugriff.

## Geräte

Jede Anlage Ihres Kontos wird im Reiter **Entdeckung** zu einem Gerät mit vier schreibgeschützten Sensoren: elektrische Leistung (W), elektrische Energie heute (kWh), thermische Leistung (W) und Wassertemperatur (°C). Ein Sensor, den die Cloud nicht meldet, bleibt leer.

## Szenen und Dashboards

**Auslöser** _Anlagenverbindung geändert_: wird ausgelöst, wenn eine Anlage online oder offline geht (Filter: Anlage und Status; Variablen: Anlagenname, neuer Status). **Aktion** _DualSun-Daten aktualisieren_: liest die Cloud sofort (Ausgaben: Anzahl der Anlagen, gesamte elektrische Leistung). **Widget** _Solarertrag_: aktuelle Leistung und Energie der ersten Anlage, Anlagen online und eine Schaltfläche zum Aktualisieren.

## Grenzen

DualSun veröffentlicht keine dokumentierte öffentliche API: die hier verwendeten Cloud-Endpunkte sind eine Annahme und müssen ggf. angepasst werden (siehe `src/dualsun.js`). Ihr Passwort wird von Gladys gespeichert und nie protokolliert.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-dualsun/issues).
