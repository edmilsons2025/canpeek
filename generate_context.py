import os

# Configurações
OUTPUT_FILE = "GEMINI.md"
PROJECT_ROOT = os.getcwd()

# Pastas e arquivos para ignorar (não incluir no contexto)
IGNORE_DIRS = {
    '__pycache__', 
    '.git', 
    '.vscode', 
    'venv', 
    'env', 
    '.idea',
    'build',
    'dist',
    '.pio'
}

IGNORE_FILES = {
    OUTPUT_FILE, 
    'generate_context.py', 
    'sessao_usuario.json', 
    '.DS_Store',
    'poetry.lock',
    'package-lock.json'
}

# Extensões de arquivos permitidas para leitura de conteúdo
ALLOWED_EXTENSIONS = {'.py', '.json', '.txt', '.md', '.html', '.css', '.js', '.xml', '.cpp', '.h', '.c', '.java', '.sh', '.ini'}

def generate_tree(startpath):
    """Gera a árvore de diretórios em formato de texto."""
    tree_str = "## 📂 1. Estrutura de Diretórios\n\n```text\n"
    tree_str += f"{os.path.basename(startpath)}/\n"
    
    for root, dirs, files in os.walk(startpath):
        # Filtrar diretórios ignorados
        dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]
        
        level = root.replace(startpath, '').count(os.sep)
        indent = '│   ' * (level)
        subindent = '├── '
        
        if root != startpath:
            tree_str += f"{indent[:-4]}├── {os.path.basename(root)}/\n"
        
        for f in files:
            if f not in IGNORE_FILES:
                tree_str += f"{indent}{subindent}{f}\n"
    
    tree_str += "```\n\n"
    return tree_str

def get_file_contents(startpath):
    """Lê o conteúdo de todos os arquivos permitidos."""
    content_str = "## 📝 2. Conteúdo dos Arquivos (Source Code)\n\n"
    
    for root, dirs, files in os.walk(startpath):
        # Filtrar diretórios ignorados
        dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]
        
        for filename in files:
            if filename in IGNORE_FILES:
                continue
                
            ext = os.path.splitext(filename)[1]
            if ext not in ALLOWED_EXTENSIONS and filename != 'requirements.txt':
                continue
                
            filepath = os.path.join(root, filename)
            rel_path = os.path.relpath(filepath, startpath)
            
            # Formatação do cabeçalho do arquivo
            content_str += f"### `{rel_path}`\n"
            
            # Detectar linguagem para markdown
            lang = "python" if ext == ".py" else ""
            if ext == ".json": lang = "json"
            if ext == ".md": lang = "markdown"
            if ext == ".txt": lang = "text"
            
            content_str += f"```{lang}\n"
            
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    content_str += f.read()
            except Exception as e:
                content_str += f"# Erro ao ler arquivo: {e}"
            
            content_str += "\n```\n\n---\n\n"
            
    return content_str

def main():
    print(f"🔄 Gerando {OUTPUT_FILE}...")
    
    header = f"# GEMINI.md - Contexto do Projeto\n\n"
    header += f"**Data de Geração:** {os.popen('date').read().strip() if os.name != 'nt' else ''}\n\n"
    header += "Este arquivo contém a estrutura completa e o código-fonte do projeto para análise de IA.\n\n---\n\n"
    
    tree = generate_tree(PROJECT_ROOT)
    contents = get_file_contents(PROJECT_ROOT)
    
    full_content = header + tree + contents
    
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        f.write(full_content)
        
    print(f"✅ Arquivo {OUTPUT_FILE} gerado com sucesso!")
    print(f"📂 Local: {os.path.join(PROJECT_ROOT, OUTPUT_FILE)}")

if __name__ == "__main__":
    main()
