# Supply Chain Mainframe OS: build specification

The SOLVES Lab, Dr. Ruben Favela. Working prototype: https://solveslab.com/os/app/

The prototype shows the behavior. This file states the rules. Values for parts, people and costs in the prototype are illustrative. Time limits, authority limits and thresholds are starting values that each company must set and sign.

## 1. Principle

The PFEP is the back end: one true value for each parameter of each part, across the extended supply chain. The OS is the execution layer: it detects, assigns, escalates, verifies and teaches. No screen stores its own copy of a number.

## 2. Life of an alarm

| State | What happens | Target |
|---|---|---|
| Detected | The rule fires. Nobody has to notice the problem. | 24 hours to contain |
| Owner | The system assigns one person, with a time limit. | 72 hours to find the cause |
| Action | The person sees the effect and cost of each option before choosing. | 5 days to apply the solution |
| Verify | The system checks the data on the evidence date. If the rule still fires, the alarm opens again. | 20 days to verify it held |
| Learn | The lesson goes to the other parts with the same mechanism, and the record is updated. |  |

Transitions: detected → owner → action → (approval, when the cost is above the limit) → verify → closed. If the rule still fires on the evidence date: verify → open again. If the time limit passes without an action: escalate one level.

## 3. Alarm rules

| Alarm | Fires when | Owner | Time limit | Level |
|---|---|---|---|---|
| Stockout | On hand is zero. | Planner | Same day | Critical |
| Saturation | The supplier’s capacity does not exceed our demand, so the buffer can never refill. | Buyer | 2 days | Critical |
| Projected shortage | Projected stock falls below zero inside ten weeks. | Buyer | 2 days | Critical |
| Below reorder point | On hand plus open orders do not cover the lead time and the buffer. | Buyer | 1 day | Act |
| Below buffer | On hand is below the buffer, and the next receipt does not restore it. | Planner | 2 days | Act |
| Lead-time drift | More than half of the buffer exists because the delivery date moves. | Supplier engineer | 7 days | Improve |
| Recovery breach | The buffer needs more than two weeks to refill. | Operations | 7 days | Improve |
| Order not confirmed | The supplier has not confirmed the date and the quantity. | Supplier | 1 day | Act |
| Data integrity | A value in the ERP does not match the PFEP record. | Data steward | 3 days | Act |

One lead alarm per part. Other conditions wait behind it. Confirmation and data alarms are separate, because another person owns them.

## 4. Calculations

- Le = (lead time + review period) / 7, in weeks
- Buffer B = 1.645 × √(Le × σd² + μ² × σL²), with σL in weeks
- Delivery share = μ²σL² / (Leσd² + μ²σL²)
- Reorder point = μ × Le + B
- Recovery R = B / (capacity − demand). If capacity does not exceed demand, the buffer never refills.
- Lot coverage = μ × review period / lot size. The signal is readable from 3.
- Priority = 10 × criticality + 20 × status + 5 × (1 − days of supply / lead time). Status: red 3, yellow 2, healthy 0.
- Pipeline index = 100 × (0.35 coverage + 0.30 recharge + 0.20 stability + 0.15 signal)
- Projected stock = on hand + open receipts − demand, per day, for ten weeks

## 5. Roles

| Role | Owns or sees | Can approve | Can change |
|---|---|---|---|
| VP supply chain | Every alarm, every approval | Everything | What nobody solved in time |
| Planner | Stock against its buffer | No spending | Plans and lot sizes |
| Buyer | Orders, confirmations and recovery | Up to $2,500 per action | Dates, quantities, capacity reservations |
| Supplier engineer | Supplier capability | Up to $5,000 per action | Delivery windows, causes at the supplier |
| Logistics | Movement and customs | Up to $5,000 per action | Transfers and freight mode |
| Operations | Recovery capacity, build sequence | No spending | Release of a production order |
| Finance | Cost of every action, cash, inventory | Read only | Unit value and carrying rate |
| Data steward | The truth of the record | No spending | Restores values in the record |
| Supplier | Only its own orders | Its own promise | Confirms dates and quantities |

## 6. Data

| Table | Content |
|---|---|
| DIM_PART | One row per part. It comes from the PFEP. |
| DIM_VENDOR, DIM_SUBTIER | Suppliers, and the suppliers behind them. |
| FACT_POSITION | Stock, one row per part per day. |
| FACT_ORDERS | One row per order line: quantity, promised date, confirmation, receipt. |
| ALARM | One row per deviation: rule, part, owner, time limit, state, level. |
| ALARM_EVENT | Every change of an alarm. Rows are added, never edited. |
| ACTION | What was decided, its cost, and the evidence date. |
| APPROVAL | Who asked, who decided, and the limit that applied. |
| ROLE | What each person can see, change and approve. |

Minimum fields for ALARM: id, rule, part, order, owner, opened_at, due_at, state, level, action_id, evidence_due_at, closed_at.

## 7. Pipelines

| Pipeline | When | What it does |
|---|---|---|
| Reconciler | Weekly | Compares the ERP with the record and raises every difference. |
| Statistician | Monthly | Measures demand and lead time, with their variation. |
| Deriver | Monthly | Calculates buffers, reorder points and recovery. |
| Publisher | After approval | Writes approved parameters to the ERP, in batches that can be reversed. |
| Governor | Daily, and after each event | Evaluates the rules, assigns the owners, and escalates. |
| Auditor | Weekly | Checks the ERP independently. It shares no code with the Publisher. |

## 8. Limits that the system must never break

- Every value is measured, calculated or signed. Nothing else enters the record.
- Read before write. Each batch has an identifier and stores the previous value.
- If a validation fails, or the row count moves more than 5%, the process stops and a person is called.
- A screen never stores its own copy of a number.
- Nobody can close an alarm by hand. The rule closes it.
- AI can explain and translate. It does not decide, and it does not write a value.

## 9. Build order

| Stage | Build | Ready when |
|---|---|---|
| 1. Record | Load the PFEP for one product family. Show the ERP differences on the record screen. | The auditor finds a value that you changed by hand. |
| 2. See | Connect positions and orders. Build the line of balance and clear to build. | All screens show the same date for the first shortage. |
| 3. Act | Add the nine rules, owners, time limits and approvals. | Every alarm has one owner, and an alarm without an action escalates. |
| 4. Connect | Open the supplier view. Add shipment events and the second tier. | A supplier changes a date, and the plan is recalculated in one minute. |
| 5. Learn | Add evidence checks, lessons and the pipeline index. | An action that did not work opens its alarm again. |

## 10. Screens

### Command

- **Purpose:** Shows the state of the whole chain in thirty seconds, and sends people to the one decision that matters first.
- **Who uses it:** Executive, every morning. Everybody else, when they start.
- **Reads:** FACT_POSITION, FACT_ORDERS, ALARM, DIM_PART. Parameters come from the PFEP, never from the ERP.
- **Rules:** The sentence at the top is a template filled with data. It is never free text from a model.
- **Writes:** Navigation only.
- **Refresh:** Positions daily at 05:00. Alarms in less than one minute after an event.
- **Acceptance test:** With zero critical alarms, the page says that no action is needed.

### My work

- **Purpose:** Gives each person a short list of decisions, in order of priority.
- **Who uses it:** Every role. The supplier sees only its own orders.
- **Reads:** ALARM filtered by owner, APPROVAL, ROLE.
- **Rules:** Priority = 10 × criticality + 20 × status + 5 × (1 − days of supply ÷ lead time). Five at a time.
- **Writes:** ACTION, APPROVAL decision.
- **Refresh:** Live.
- **Acceptance test:** A user never sees an alarm that the user cannot act on, and never lacks one that the user owns.

### Alarms

- **Purpose:** Turns a deviation into a commitment with an owner, a time limit and evidence.
- **Who uses it:** Planners, buyers, supplier engineers, operations, data steward, supplier.
- **Reads:** PFEP parameters, FACT_POSITION, FACT_ORDERS.
- **Rules:** Nine rules. One lead alarm per part. The other conditions wait behind it. Time limits from one day to one week.
- **Writes:** ALARM, ALARM_EVENT. The close is written by the engine, never by a person.
- **Refresh:** Evaluated after every event, and every night for the full catalog.
- **Acceptance test:** Remove the cause in the data and the alarm closes alone. Mark it as solved without changing the data, and it must open again.

### Supply network

- **Purpose:** Shows where the problem is, also one tier behind the supplier.
- **Who uses it:** Supplier engineers, buyers, logistics.
- **Reads:** DIM_VENDOR, DIM_SUBTIER, shipment events, ALARM.
- **Rules:** The color is the worst open alarm of the parts from that location. Dashed lines show second-tier material.
- **Writes:** Navigation only.
- **Refresh:** Shipment events as they arrive. Second-tier availability weekly, from the supplier portal.
- **Acceptance test:** Change a second-tier availability, and the color of the line changes.

### Line of balance

- **Purpose:** Shows the future stock of each part, week by week.
- **Who uses it:** Planners and buyers.
- **Reads:** FACT_POSITION, FACT_ORDERS, demand from the PFEP.
- **Rules:** Stock + confirmed receipts − demand. Red if any day of the week is below zero.
- **Writes:** Navigation to the part.
- **Refresh:** After each order, receipt or demand change.
- **Acceptance test:** The same part shows the same first shortage here, in Alarms and in Clear to build.

### Clear to build

- **Purpose:** Prevents the start of an order that cannot be finished.
- **Who uses it:** Operations and planners.
- **Reads:** Production orders, BOM from PLM, projected stock.
- **Rules:** Every part on hand or arriving before the start. One missing part blocks the order.
- **Writes:** Order release permission to the ERP or MES.
- **Refresh:** After each change in stock or orders.
- **Acceptance test:** An order with one missing part cannot be released.

### Orders

- **Purpose:** Tells the buyer which order to move, and to which date.
- **Who uses it:** Buyers and suppliers.
- **Reads:** FACT_ORDERS, line of balance.
- **Rules:** The first order after the shortage moves in, to two days before the gap. Orders without confirmation go to the supplier.
- **Writes:** Order change request to the ERP. Confirmation from the supplier portal.
- **Refresh:** Live.
- **Acceptance test:** After a date changes, the action disappears or moves to the next order.

### Inventory

- **Purpose:** Compares inventory with its design, in money, for each part.
- **Who uses it:** Finance, planners, executive.
- **Reads:** FACT_POSITION, unit value from Finance, PFEP buffer and ownership factor.
- **Rules:** Target = owned pipeline + buffer. Reported twice: as the books show it, and normalized for ownership.
- **Writes:** Inventory actions as alarms.
- **Refresh:** Daily.
- **Acceptance test:** A change of Incoterm moves the book value and does not move the normalized value.

### Suppliers

- **Purpose:** Separates who is late from why.
- **Who uses it:** Buyers and supplier engineers.
- **Reads:** Receipts, confirmations, PFEP supplier and resource domains.
- **Rules:** The cause selects the control: capacity, date changes, delivery variation, or nothing more than a buffer.
- **Writes:** Control plan entries.
- **Refresh:** Weekly.
- **Acceptance test:** Two suppliers with the same on-time score can show different controls.

### Pipeline health

- **Purpose:** Shows if the chain is becoming stronger or weaker.
- **Who uses it:** Executive and leadership review.
- **Reads:** PFEP parameters, ALARM, DIM_SUBTIER, FACT_ORDERS.
- **Rules:** 100 × (0.35 coverage + 0.30 recharge + 0.20 stability + 0.15 signal). The weights are published beside the number.
- **Writes:** Nothing. It is a reading.
- **Refresh:** Daily, with a trend of twelve months.
- **Acceptance test:** Cut a healthy buffer and the index must fall.

### People

- **Purpose:** Makes every commitment visible, with its full history.
- **Who uses it:** Leadership, and each person for their own commitments.
- **Reads:** ALARM, ALARM_EVENT, ACTION, APPROVAL, ROLE.
- **Rules:** An alarm without an action at its time limit moves to the next level of authority.
- **Writes:** Nothing. The history cannot be edited.
- **Refresh:** Live.
- **Acceptance test:** Every change of a date, a quantity or a parameter has a name, a time and a reason.

### The record

- **Purpose:** Keeps one true version of every number.
- **Who uses it:** Data steward, and everybody as readers.
- **Reads:** PLM, ERP, CRM, contracts, receipts.
- **Rules:** Every value is measured, calculated or signed. The ERP is compared with the record every week.
- **Writes:** Parameters to the ERP in identified batches, with the previous value stored.
- **Refresh:** Statistics monthly, suppliers weekly, positions daily.
- **Acceptance test:** Edit a value by hand in the ERP, and the auditor must raise an alarm.
