# VectorShift Assessment: How To Test

This checklist is written so you can reproduce the results during the interview.

## 0) Start the servers

### Backend
```powershell
cd "c:\Users\deves\Downloads\frontend_technical_assessment-20260323T141737Z-1-001\frontend_technical_assessment\backend"
.\venv\Scripts\activate
uvicorn main:app --reload
```
Backend should be reachable at `http://localhost:8000`.

### Frontend
```powershell
cd "c:\Users\deves\Downloads\frontend_technical_assessment-20260323T141737Z-1-001\frontend_technical_assessment\frontend"
npm i
npm start
```
Frontend should be reachable at `http://localhost:3000`.

## 1) Test Part 1 (Node Abstraction) quickly

1. Drag nodes from the toolbar onto the canvas:
   - `Input`
   - `Text`
   - `Output`
   - plus any of: `File Input`, `Prompt`, `JSON Output`, `Merger`, `Transform`
2. Confirm all nodes share a consistent “card” UI layout (same header style, same form styling).

If you add a node type and it still looks “card-like”, that demonstrates the abstraction is working.

## 2) Test Part 3 (Text Node Logic) — resize + variables

### 2.1 Height/width auto-resize
1. Add a `Text` node.
2. Click in the `Text` textarea.
3. Type a short message, then type a long one:
   - Expected: node height should grow as the textarea wraps/scrollHeight increases.
   - Expected: node width should grow based on the longest line length.

### 2.2 Variable handles from `{{variableName}}`
1. In the `Text` node textarea, enter this example:
   - `Hello {{input}} world`
2. Expected:
   - A new **left-side target handle** appears.
   - It corresponds to `input` (handle id suffix is `var-input`).
3. Change the text to include another variable:
   - `{{input}} and {{anotherVar}}`
4. Expected:
   - A second left-side handle appears (unique variables only).

### 2.3 Invalid variable names don’t create handles
Try one invalid example:
- `{{1abc}}` (starts with a number)
Expected: no handle is created for that token.

## 3) Test Part 4 (Backend Integration) — submit + DAG detection

Your submit button posts `{nodes, edges}` to the backend, then shows an alert:
`Nodes: X`, `Edges: Y`, `Is DAG: Yes/No`.

### 3.1 Test a DAG (Is DAG = Yes)
Use a 3-node pipeline shaped like a line:
1. Add nodes: `Input`, `Text`, `Output`.
2. In the `Text` node textarea, ensure there is at least one variable, for example:
   - `{{x}}`
   (This gives the Text node a left target handle so edges can connect into it.)
3. Create edges:
   1. Connect `Input` (its right source handle) -> `Text` (the left target handle for `x`).
   2. Connect `Text` (right source handle) -> `Output` (left target handle).
4. Click `Submit`.
Expected:
- `Is DAG: Yes`

### 3.2 Test a cycle (Is DAG = No)
Create a cycle using two Text nodes (both have sources and targets):
1. Add nodes: `Text A`, `Text B`.
2. For Text A, set textarea to:
   - `{{a}}`
3. For Text B, set textarea to:
   - `{{b}}`
4. Create edges:
   1. Connect `Text A` (right source) -> `Text B` (left target `b`).
   2. Connect `Text B` (right source) -> `Text A` (left target `a`).
5. Click `Submit`.
Expected:
- `Is DAG: No`

## 4) Troubleshooting

### If Submit fails
- Make sure the backend is running on `http://localhost:8000`.
- Open the browser DevTools console and check for CORS / network errors.

### If you can’t connect into Text
- Text only has left target handles when it contains valid `{{variable}}` tokens.

## Deep, super-simple walkthrough (like explaining to a beginner)

This project is like a “pipeline playground”.
You create a tiny workflow by dragging boxes (nodes) and drawing arrows (edges) between them.

### First: learn the parts of the screen

1. **Top toolbar**
   - This is where you choose what kind of box to add.
   - Each item (like `Input`, `Text`, `Output`, etc.) is a different node type.
2. **Canvas (big empty area)**
   - This is where boxes appear.
   - You can drag nodes around.
3. **Handles (small connection dots)**
   - These are the places where arrows can start or end.
   - Think of them like “ports”:
     - **Left handles** = “things that can send data INTO this node” (inputs).
     - **Right handles** = “things that send data OUT of this node” (outputs).
4. **Submit button**
   - When you press it, the app sends your boxes + arrows to the backend.
   - Then an alert pops up with:
     - how many nodes you created
     - how many edges (arrows) you created
     - whether the arrows make a cycle or not (DAG check)

### Now: learn the “Text variable handles” rule (Part 3)

The `Text` node has special magic:
If you type something like this in the Text box:
- `Hello {{input}}`

Then the node automatically creates a **new left handle** for `input`.

Why? Because the Text node is saying:
“Hey, I found a variable named `input`, so you are allowed to connect something to me for `input`.”

Important detail:
- If you type `{{1abc}}` (not a valid JS variable name), no handle is created.
- If you type `{{myVar}}`, a handle is created.

### Complete the DAG test (the ‘Yes’ case)

Goal: make arrows that go in a single direction with no loops.

Follow these steps exactly:

1. Add nodes
   - Drag `Input` onto the canvas
   - Drag `Text` onto the canvas
   - Drag `Output` onto the canvas
2. Turn on the Text’s input port
   - Click inside the `Text` textarea
   - Type: `{{x}}`
3. Connect arrows (make Input -> Text -> Output)
   - Find the **right handle** on `Input` (it’s the output port)
   - Drag from it to the **left handle** on `Text` (the one created for `x`)
   - Then drag from the **right handle** on `Text` to the **left handle** on `Output`
4. Click `Submit`
5. Expected popup:
   - `Nodes: 3` (usually)
   - `Edges: 2`
   - `Is DAG: Yes`

What’s happening here (in plain English):
The arrows go:
Input -> Text -> Output
That path never loops back to a previous node, so there is no cycle.

### Complete the cycle test (the ‘No’ case)

Goal: create arrows that loop back and form a circle.

Follow these steps:

1. Add nodes
   - Drag `Text` onto the canvas (call it Text A)
   - Drag another `Text` onto the canvas (call it Text B)
2. Create variable handles
   - In Text A, type: `{{a}}`
   - In Text B, type: `{{b}}`
   This makes:
   - Text A has a left input handle for `a`
   - Text B has a left input handle for `b`
3. Connect arrows to make a loop
   - Connect: Text A (right handle) -> Text B (left handle for `b`)
   - Connect: Text B (right handle) -> Text A (left handle for `a`)
4. Click `Submit`
5. Expected popup:
   - `Is DAG: No`

What’s happening here:
Text A -> Text B -> Text A
That is a loop (cycle), so it is not a DAG.

## If something doesn’t work: quick fixes

1. “No handle appears on Text”
   - You probably didn’t type a valid variable token in `{{double curly braces}}`.
   - Try exactly: `{{x}}`
2. “Backend alert doesn’t show up”
   - Make sure backend is running on `http://localhost:8000`.
   - Make sure frontend is running on `http://localhost:3000`.
3. “Submit says Failed to parse pipeline”
   - Usually means the backend server crashed or is not reachable.

This app is basically a pipeline graph builder (like LEGO for workflows), not a real “execute the pipeline” system.

Nodes are boxes.
Handles are ports where arrows can connect.
Edges are arrows connecting ports.
When you click Submit, the frontend sends the graph to the backend.
The backend only analyzes the graph structure:
counts how many nodes/edges you made
checks if the connections contain a cycle (DAG check)
It does not actually run LLMs, transform text, or process real files.
So yes: it’s “showing the pipeline” and letting you build it; the evaluation is about the graph shape.

What each node does (what it can connect to)
1) Input (customInput)
One output on the right:
handle id suffix: value
Meaning in the editor: “this node can send something into the pipeline”.
2) Text (text) (special node for Part 3)
One output on the right:
handle id suffix: output
Left side handles are dynamic:
if your text contains {{someVar}} with a valid JS identifier, it creates a left target handle for someVar
handle id suffix format: var-<variableName>
Meaning: “this node can receive values for the variables it found in the text”.
3) Output (customOutput)
One input on the left:
handle id suffix: value
Meaning: “this node receives the final result”.
4) LLM (llm)
Two inputs on the left:
system (top-left)
prompt (bottom-left)
One output on the right:
response
Meaning: “feed system/prompt in, get response out” (UI-only in this assessment).
5) Your 5 extra nodes (the “demonstrate the abstraction” part)
File Input (fileInput)

One output on the right: value
It also has dropdowns (“Source Type” etc.) but there is no real file upload logic.
Meaning: “placeholder source node that you can connect from”.
Prompt (promptOnly)

One input on the left: prompt
One output on the right: response
Meaning: “single prompt in -> response out” (still UI-only).
JSON Output (jsonOutput)

One input on the left: value
Meaning: “a sink that receives something” (again, UI-only).
Merger (merger)

Two inputs on the left:
a (top-left)
b (bottom-left)
One output on the right: out
Meaning: “combine two connections into one output” (only affects graph connections).
Transform (transform)

One input on the left: input
One output on the right: output
It has a dropdown like Trim/Uppercase/Lowercase, but nothing is actually transformed in this assessment.
Meaning: “a transform step in the graph” (UI-only).
Can you insert a file into “File Input”?
Not really.

The File Input node is not an upload widget.
It’s only a UI form (name + dropdown) and an output handle (value) for connecting in the graph.
If you want real file handling, you’d need to add something like <input type="file"> and then store/parse the file contents—but that was not required by the assignment.

How to explain “Merger / Transform” in one sentence (interview-friendly)
“Merger and Transform are extra node types that show the abstraction works: they provide consistent handles so the user can connect pipelines, but the backend only checks whether the resulting connection graph is a DAG.”
Quick example (how to build a pipeline)
Drag Input -> Text -> Output
In Text, type {{x}} so a left handle appears
Connect:
Input(value) -> Text(var-x)
Text(output) -> Output(value)
Click Submit → backend returns counts + is_dag
If you tell me what exact pipeline you want (like “Input + Text into Merger”), I’ll give you the exact handle-to-handle connections to make it DAG/No-DAG.