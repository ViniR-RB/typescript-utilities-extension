import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {
    console.log('TypeScript Utilities extension ativada!');

    // Registra o provider de código actions
    const provider = vscode.languages.registerCodeActionsProvider(
        'typescript',
        new ImplementInterfaceProvider(),
        {
            providedCodeActionKinds: [vscode.CodeActionKind.QuickFix]
        }
    );

    context.subscriptions.push(provider);

    // Registra o comando para implementar interface
    const command = vscode.commands.registerCommand(
        'typescript-utilities.implementInterface',
        (interfaceName: string, currentFilePath: string) => {
            implementInterface(interfaceName, currentFilePath);
        }
    );

    context.subscriptions.push(command);
}

class ImplementInterfaceProvider implements vscode.CodeActionProvider {
    provideCodeActions(
        document: vscode.TextDocument,
        range: vscode.Range,
        context: vscode.CodeActionContext,
        token: vscode.CancellationToken
    ): vscode.CodeAction[] {
        const actions: vscode.CodeAction[] = [];
        
        // Verifica se o cursor está em uma linha que contém "interface"
        const lineText = document.lineAt(range.start.line).text;
        const interfaceMatch = lineText.match(/export\s+default\s+interface\s+(\w+)/);
        
        if (interfaceMatch) {
            const interfaceName = interfaceMatch[1];
            const action = new vscode.CodeAction(
                `Implementar ${interfaceName} em um novo arquivo`,
                vscode.CodeActionKind.QuickFix
            );
            
            action.command = {
                command: 'typescript-utilities.implementInterface',
                title: 'Implementar Interface',
                arguments: [interfaceName, document.uri.fsPath]
            };
            
            actions.push(action);
        }
        
        return actions;
    }
}

function implementInterface(interfaceName: string, currentFilePath: string) {
    const currentDir = path.dirname(currentFilePath);
    const currentFileName = path.basename(currentFilePath, '.ts');
    const implFileName = `${currentFileName}_impl.ts`;
    const implFilePath = path.join(currentDir, implFileName);
    
    // Converte o nome da interface para PascalCase se necessário
    const className = `${interfaceName}Impl`;
    
    // Cria o conteúdo do arquivo de implementação
    const implContent = `import ${interfaceName} from './${currentFileName}';

export default class ${className} implements ${interfaceName} {
    constructor() {
        // TODO: Implementar construtor
    }
    
    // TODO: Implementar métodos da interface ${interfaceName}
}
`;

    // Verifica se o arquivo já existe
    if (fs.existsSync(implFilePath)) {
        vscode.window.showWarningMessage(`O arquivo ${implFileName} já existe!`);
        return;
    }

    // Cria o arquivo
    fs.writeFileSync(implFilePath, implContent);
    
    // Abre o arquivo criado
    vscode.workspace.openTextDocument(implFilePath).then((doc: vscode.TextDocument) => {
        vscode.window.showTextDocument(doc);
        vscode.window.showInformationMessage(`Arquivo ${implFileName} criado com sucesso!`);
    });
}

export function deactivate() {}
