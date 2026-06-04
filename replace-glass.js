const fs = require('fs');
const path = require('path');

function replaceRecursively(dir) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            replaceRecursively(fullPath);
        } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            if (content.includes('glass-panel')) {
                content = content.replace(/glass-panel/g, 'notion-card');
                fs.writeFileSync(fullPath, content);
                console.log(`Updated: ${fullPath}`);
            }
        }
    }
}

replaceRecursively(path.join(__dirname, 'frontend/src'));
console.log('Done!');
