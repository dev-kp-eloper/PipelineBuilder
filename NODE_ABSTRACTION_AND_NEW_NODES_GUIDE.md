# VectorShift Assessment - Node Abstraction + New Nodes (Step-by-step)

This document is written so someone can read it and then confidently implement the same ideas even if they’re new to React.

It focuses on **Part 1: Node Abstraction**:
1. Create a shared abstraction so nodes don’t copy-paste layout code.
2. Add **5 new nodes** to demonstrate the abstraction.

---

## 0) What the assignment asked (Part 1)

In `/frontend/src/nodes`, you get a few node components for different node types:
`inputs`, `outputs`, `LLMs`, and `text`.

The original code was “repeat-y”:
each node file had its own wrapper `<div>`, its own header/title text, and it manually created ReactFlow `Handle`s.

The goal was:
- Extract the common layout + handle rendering into one place (a reusable abstraction).
- Make it quick to create new nodes with consistent styling and consistent handle IDs.
- Add **5 new node types**.

---

## 1) Before: what was “copy-pasted” in the original nodes

Originally, each node file (like `inputNode.js`, `outputNode.js`, `llmNode.js`, `textNode.js`) followed the same pattern:
1. Return a wrapper card `<div>` with inline styles (width/height/border).
2. Show some title/text.
3. Manually write one or more ReactFlow `Handle`s:
   - `type="source"` for outputs (right side)
   - `type="target"` for inputs (left side)
   - `id` like `${id}-value` or `${id}-output` or `${id}-system`

### Why this is painful
When you add more node types, you end up repeating:
- the same “card wrapper” structure
- the same “header / spacing”
- the same handle-id bookkeeping

---

## 2) What I created: the abstraction layer

### File created
- `frontend/src/nodes/nodeTemplate.js`

This file exports **two reusable components**:
1. `NodeShell`
2. `NodeForm`

### 2.1 `NodeShell`: the shared “node card + handles”

`NodeShell` takes:
- `id`
- `title` and optional `subtitle`
- `handles` = an array describing which handles to render
- optional `style` for node size overrides
- `children` = whatever UI content the specific node wants inside the card

#### The important part: handle IDs are generated consistently
`NodeShell` loops through `handles` and renders ReactFlow `Handle` components.

For every handle, it sets:
- `id = <nodeId>-<idSuffix>`

So if a node has:
- node id: `text-0`
- variable handle idSuffix: `var-x`

Then the actual handle id becomes:
- `text-0-var-x`

This prevents handle-id collisions across different nodes in the graph.

### 2.2 `NodeForm`: the shared field editor UI

Some nodes need editable fields like “Name” or “Type”.

`NodeForm` takes:
- `initialValues`
- `fields` description list
- `onFieldChange`

It knows how to render:
- `kind: "select"` as a `<select>`
- otherwise renders a normal `<input type="text">`

This keeps “Input/Output/Transform/etc” styling consistent.

---

## 3) What I changed: refactor existing nodes to use the abstraction

These changes are what “extract common code” looks like in practice.

### 3.1 Refactored node files
- `frontend/src/nodes/inputNode.js`
- `frontend/src/nodes/outputNode.js`
- `frontend/src/nodes/llmNode.js`
- `frontend/src/nodes/textNode.js`

### 3.2 How each original node was modified

#### A) `inputNode.js` (Input node)
Original behavior (conceptually):
- had local state for name and type
- rendered a simple card
- created one right-side source handle: `${id}-value`

New structure:
1. Uses `NodeShell` to draw the card + header.
2. Uses `NodeForm` to render the “Name” and “Type” editors.
3. Provides `handles` to `NodeShell`:
   - one handle:
     - `type: "source"`
     - `position: Position.Right`
     - `idSuffix: "value"`

Also:
- when the user edits Name/Type, it calls `updateNodeField(id, key, value)` so `nodes/edges` sent to backend reflect the latest edits.

#### B) `outputNode.js` (Output node)
Original behavior (conceptually):
- rendered a card
- created one left-side target handle: `${id}-value`

New structure:
1. Uses `NodeShell`.
2. Uses `NodeForm` for “Name” and “Type”.
3. Provides `handles` to `NodeShell`:
   - one handle:
     - `type: "target"`
     - `position: Position.Left`
     - `idSuffix: "value"`

#### C) `llmNode.js` (LLM node)
Original behavior (conceptually):
- two left-side target handles:
  - system
  - prompt
- one right-side source handle:
  - response

New structure:
1. Uses `NodeShell`.
2. Provides a `handles` list with:
   - target `system` at `top: 33%`
   - target `prompt` at `top: 66%`
   - source `response` on the right

There’s no special form logic needed here; it’s mostly handle placement.

#### D) `textNode.js` (Text node, Part 3)
Original behavior (conceptually):
- fixed size card
- one right output handle: `${id}-output`
- one text input

New structure:
1. Uses `NodeShell` for the card.
2. Replaces the input with a `textarea` and auto-resizes it (Part 3 requirement).
3. Computes variable names from the text (from `variableUtils.js`).
4. For each detected variable, it adds a dynamic LEFT handle.
   - handle `type: "target"`
   - handle `position: Position.Left`
   - handle `idSuffix: var-<variableName>`
5. Keeps the output handle:
   - `type: "source"`
   - `position: Position.Right`
   - `idSuffix: "output"`

---

## 4) The 5 new nodes I added (Part 1 demonstration)

These nodes are mainly to demonstrate: “adding new node types is now fast”.

All 5 nodes are built on **`NodeShell`**.
Some also use **`NodeForm`** for consistent field UI.

### How a new node type becomes draggable
To make a new node available:
1. Create a new node component file exporting a React component.
2. Register it in `frontend/src/ui.js` in the `nodeTypes` mapping.
3. Add it to the toolbar list in `frontend/src/toolbar.js` so it can be dragged.

This is the same pattern you can repeat for any future node.

---

## 5) Node #1: `File Input` (`fileInput`)

### File added
- `frontend/src/nodes/fileInputNode.js`

### What it renders
1. A card:
   - title: “File Input”
   - subtitle: “Bring content into the pipeline”
2. A small form:
   - `Name` (text input)
   - `Source Type` (select with `Text`, `Image`, `Document`)

### Handles
It has exactly **one output handle**:
- `type: "source"`
- `position: Position.Right`
- `idSuffix: "value"`

### Why it exists
It’s a “source” style node placeholder. It shows that even new node types follow the same abstraction rules.

---

## 6) Node #2: `Prompt` (`promptOnly`)

### File added
- `frontend/src/nodes/promptOnlyNode.js`

### What it renders
1. A card:
   - title: “Prompt”
   - subtitle: “User prompt -> LLM”
2. No NodeForm (it’s static UI).

### Handles
It has two handles:
1. Left target handle:
   - `idSuffix: "prompt"`
   - placed at `top: 55%`
2. Right source handle:
   - `idSuffix: "response"`

### Why it exists
It demonstrates you can create a node with only handles + card UI, with no editable form.

---

## 7) Node #3: `JSON Output` (`jsonOutput`)

### File added
- `frontend/src/nodes/jsonOutputNode.js`

### What it renders
1. A card:
   - title: “JSON Output”
   - subtitle: “Send results outward”
2. A NodeForm with:
   - `Name`
   - `Format` (JSON/Text/CSV)

### Handles
It has exactly **one input** handle (a “sink”):
- `type: "target"`
- `position: Position.Left`
- `idSuffix: "value"`

### Why it exists
It demonstrates a node that only consumes connections (target handle).

---

## 8) Node #4: `Merger` (`merger`)

### File added
- `frontend/src/nodes/mergerNode.js`

### What it renders
Just a card with hint text:
- “Combine two inputs”
- “Connect `a` and `b`, then read `out`”

### Handles
It has:
1. Two left target handles:
   - `idSuffix: "a"` at `top: 33%`
   - `idSuffix: "b"` at `top: 66%`
2. One right source handle:
   - `idSuffix: "out"`

### Why it exists
It shows that multi-input nodes are easy now: you just add more entries in `handles`.

---

## 9) Node #5: `Transform` (`transform`)

### File added
- `frontend/src/nodes/transformNode.js`

### What it renders
1. Card:
   - title: “Transform”
   - subtitle: “input -> transformed output”
2. NodeForm select:
   - `Operation` dropdown:
     - Trim
     - Uppercase
     - Lowercase

### Handles
Two handles:
1. Left target:
   - `idSuffix: "input"`
   - top: `55%`
2. Right source:
   - `idSuffix: "output"`
   - top: `55%`

### Why it exists
It demonstrates a node with both:
- editable configuration
- connectable input/output handles

---

## 10) Registration: where node types are wired into ReactFlow

### File modified
- `frontend/src/ui.js`

The key part:
`const nodeTypes = { ... }`

Entries follow:
- key = string used by ReactFlow as the node `type`
- value = imported React component

For the 5 new nodes I added entries:
- `fileInput: FileInputNode`
- `promptOnly: PromptOnlyNode`
- `jsonOutput: JsonOutputNode`
- `merger: MergerNode`
- `transform: TransformNode`

### File modified
- `frontend/src/toolbar.js`

This is where the draggable chips are defined:
- `<DraggableNode type="fileInput" label="File Input" />`
- `<DraggableNode type="promptOnly" label="Prompt" />`
- etc.

So when you drag the chip:
1. the `type` string is stored in drag data
2. when dropped, `ui.js` creates a node with `type`
3. ReactFlow uses `nodeTypes[type]` to render the correct component

---

## 11) One important “plumbing” fix: node ID generation

### File modified
- `frontend/src/store.js`

ReactFlow nodes need unique `id`s.

`getNodeID(type)` generates them like:
- `${type}-${counter}`

To make it safe, I added:
- `nodeIDs: {}` to the zustand store initial state

This prevents errors when you call `getNodeID` for the first time for a type.

---

## 12) What to tell in the interview (short but accurate)

If they ask:
“How did you make adding nodes faster?”

You can say:
1. “I extracted the shared card layout and handle rendering into `NodeShell`.”
2. “I also extracted consistent form rendering into `NodeForm`.”
3. “Now every node is mostly just: define `title/subtitle`, define `handles`, and put custom content in `children`.”
4. “Then I registered each node in `nodeTypes` and added it to the toolbar so it becomes draggable.”

---

## 13) If you want to add NODE #6 (template)

To add another node in the same style:
1. Create `frontend/src/nodes/<yourNodeFile>.js`
2. Export `export const <YourNodeName> = ({ id, data }) => { ... }`
3. Return a `<NodeShell id={id} title="..." handles={[ ... ]}> ... </NodeShell>`
4. If it has fields, render `<NodeForm ... />` inside.
5. Import the component in `frontend/src/ui.js` and add it to `nodeTypes`.
6. Add a draggable chip in `frontend/src/toolbar.js`.

