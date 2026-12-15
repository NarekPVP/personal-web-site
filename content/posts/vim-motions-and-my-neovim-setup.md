---
title: "Vim motions are worth learning. Here is my Neovim setup"
summary: "How Vim motions work, why they help you as a developer, and a tour of my Neovim config. You can try the motions inside this post."
date: 2026-12-15
---

Think about what you do in your editor all day. You write some new code, but most of the time you read, jump to another line, change one word, delete a block, and go back to check something. Vim motions are made for exactly this kind of work.

In this post I explain how they work and why I think every developer should try them. Then I show you my own Neovim setup, which you can copy and change.

## Two modes, one idea

In a normal editor, every key types a letter. Vim is different because it has **modes**:

- In **insert mode**, you type text as usual.
- In **normal mode**, every key is a command. This is where you move and edit.

You press `key:i` to start typing and `key:Esc` to go back to normal mode. It feels strange at first. But it means you don't need to hold `key:Ctrl` or `key:Alt` for every action, and your hands can stay in the middle of the keyboard.

## Motions work like a language

This is the part that makes Vim special. You don't learn hundreds of shortcuts. You learn a few small "words" and put them together.

| You type | It means | Result |
| --- | --- | --- |
| `key:d` `key:w` | delete + word | Deletes to the next word |
| `key:c` `key:i` `key:w` | change + inside + word | Replaces the word under the cursor |
| `key:c` `key:i` `key:"` | change + inside + quotes | Replaces the text inside the quotes |
| `key:d` `key:d` | delete + line | Deletes the whole line |
| `key:y` `key:i` `key:(` | copy + inside + brackets | Copies everything inside the brackets |

When you know that `key:d` means delete, and then you learn that `key:}` moves to the next empty line, you already know what `key:d` `key:}` does. Every new motion works with all the commands you know.

### Try it here

This is a small Vim editor. Press a button to watch a command, or click the code and use your own keyboard.

```vim-playground
const user = getUser("old name");
if (user.isActive && user.isAdmin) {
  sendEmail(user, "welcome");
  console.log("debug");
}
---
3w | Jump 3 words
ci"Narek<Esc> | Change the text in quotes
jf(ci(isAdmin<Esc> | Change the condition
3jdd | Delete the debug line
wcwaccount<Esc>jbbb.fu. | Rename, then repeat with a dot
```

The last button shows my favorite key: the dot. `key:.` repeats your last change. You change a word once, move to the next place, and press one key.

## The motions to learn first

Please don't try to learn everything in one day. These are enough to start:

| Keys | What they do |
| --- | --- |
| `key:h` `key:j` `key:k` `key:l` | Move left, down, up, right |
| `key:w` `key:b` | Next word, previous word |
| `key:0` `key:$` | Start of the line, end of the line |
| `key:g` `key:g` and `key:G` | Top of the file, bottom of the file |
| `key:f` + a letter | Jump to that letter on the line |
| `key:o` | Open a new line below and start typing |
| `key:u` | Undo |
| `key:.` | Repeat the last change |

You can also put a number before a motion. `key:5` `key:j` moves down five lines, and `key:3` `key:w` jumps three words.

## Is it really faster?

Yes, but not in the first days. In the beginning you will be slower, and that is normal. Your hands need time to learn.

For me, speed is not the most important part anyway. The real win is **focus**. When you can change code without thinking about the mouse or the menus, you keep your attention on the problem.

> [!TIP]
> You don't have to leave your editor to learn Vim motions. VS Code has the VSCodeVim extension, JetBrains IDEs have IdeaVim, and Visual Studio has VsVim. The motions are the same everywhere, so you only learn them once.

## My Neovim setup

Neovim is a modern version of Vim. You configure it with Lua, and with plugins it can do most of the things you expect from an IDE. My whole config is open source:

```github
NarekPVP/narek-nvim
My personal Neovim config, written in Lua
```

The structure is simple. Basic settings live in `core`, and every plugin has its own file:

```text
~/.config/nvim
├── init.lua
└── lua
    ├── core
    │   ├── configs.lua     basic settings
    │   ├── mappings.lua    my shortcuts
    │   └── lazy.lua        plugin manager
    └── plugins
        ├── telescope.lua   search
        ├── lsp.lua         code intelligence
        ├── cmp.lua         autocomplete
        └── ...
```

When I want to change something, I know which file to open. When I don't like a plugin, I delete one file.

### Settings that help with motions

```lua title="lua/core/configs.lua" {2-3,9}
-- Line Numbers
vim.wo.number = true
vim.wo.relativenumber = true

-- Clipboard
vim.opt.clipboard = "unnamedplus"

-- Other
vim.opt.scrolloff = 8
vim.opt.wrap = false
```

The most useful line here is `relativenumber`. It shows how far every line is from your cursor. If the line you want has the number 7 next to it, you press `key:7` `key:j` and you are there. No counting.

`scrolloff = 8` keeps eight lines visible above and below the cursor, so you always see some code around it. And `unnamedplus` connects Neovim with the system clipboard, so you can copy in Neovim and paste in your browser.

### My favorite shortcuts

```lua title="lua/core/mappings.lua" {5}
-- Leader
vim.g.mapleader = " "

-- Insert
vim.keymap.set("i", "jj", "<Esc>")

-- Splits
vim.keymap.set("n", "|", ":vsplit<CR>")
vim.keymap.set("n", "\\", ":split<CR>")
```

If you copy only one thing from my config, take the `jj` line. The `key:Esc` key is far away and you need it all the time. With this mapping, you press `key:j` two times to leave insert mode. It works in the small editor above too.

My leader key is `key:Space`. The leader is a key that starts your own shortcuts. These are the ones to know:

| Shortcut | What it does |
| --- | --- |
| `key:Space` `key:f` `key:f` | Find a file by name |
| `key:Space` `key:f` `key:w` | Search for text in the whole project |
| `key:Space` `key:e` | Open or close the file tree |
| `key:Space` `key:w` | Save the file |
| `key:g` `key:d` | Go to the definition |
| `key:K` | Show the documentation |
| `key:Space` `key:l` `key:r` | Rename a symbol everywhere |
| `key:Tab` | Go to the next open file |
| `key:Ctrl` + `key:\` | Open the terminal |

### Plugins

These plugins do most of the work:

- **lazy.nvim** installs and updates all the other plugins.
- **telescope.nvim** finds files and text very quickly.
- **nvim-lspconfig** and **mason.nvim** connect language servers. They give you go to definition, rename, errors and code actions, like in VS Code.
- **nvim-cmp** shows autocomplete.
- **nvim-treesitter** understands the code, so the syntax colors are better.
- **conform.nvim** formats the file every time I save it.
- **gitsigns.nvim** shows which lines changed since the last commit.
- **vscode.nvim** is my color theme. The code blocks in this post use the same colors.

Formatting on save is only a few lines, and after a few days you forget that formatting exists:

```lua title="lua/plugins/conform.lua"
vim.api.nvim_create_autocmd("BufWritePre", {
	pattern = "*",
	callback = function(args)
		require("conform").format({ bufnr = args.buf })
	end,
})
```

## How to install it

You need Neovim 0.11 or newer, Git, a C compiler, and [ripgrep](https://github.com/BurntSushi/ripgrep) for text search. The config also installs a Go language server, so you need Go for that one. A [Nerd Font](https://www.nerdfonts.com) makes the icons look right.

> [!WARNING]
> If you already have a Neovim config, save it first. The first command below does that.

```bash title="Terminal"
# Keep your old config safe
mv ~/.config/nvim ~/.config/nvim.backup

# Get my config and open Neovim
git clone https://github.com/NarekPVP/narek-nvim ~/.config/nvim
nvim
```

The first start takes a little time, because lazy.nvim downloads the plugins. Wait until it finishes, then close Neovim and open it again.

For TypeScript, and for formatting on save, install these tools from inside Neovim:

```vim
:MasonInstall typescript-language-server prettier stylua
```

## How to start without pain

1. Run `:Tutor` in Neovim. It is a short, practical lesson and it is already installed.
2. Turn on Vim mode in the editor you use now, and keep working on your real projects.
3. Learn two or three new motions every week, not twenty.
4. When you do something slowly, ask yourself: "Is there a motion for this?" Usually there is.

Also, don't start with a huge config. Take a small one, like mine, read every file, and change what you don't like. A config is good when you understand it.

If you try it, or if you have a question about my setup, [write to me](/#contact). Happy editing!
