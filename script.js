if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

function init() {
    const catalogData = {
        name: 'Каталог товаров',
        hasChildren: true,
        items: [
            {
                name: 'Мойки',
                hasChildren: true,
                items: [
                    {
                        name: 'Ulgran',
                        hasChildren: true,
                        items: [
                            { name: 'Smth', hasChildren: false, items: [] },
                            { name: 'Smth', hasChildren: false, items: [] }
                        ]
                    },
                    {
                        name: 'Vigro Mramor',
                        hasChildren: false,
                        items: []
                    },
                    {
                        name: 'Handmade',
                        hasChildren: true,
                        items: [
                            { name: 'Smth', hasChildren: false, items: [] },
                            { name: 'Smth', hasChildren: false, items: [] }
                        ]
                    },
                    {
                        name: 'Vigro Glass',
                        hasChildren: false,
                        items: []
                    }
                ]
            },
            {
                name: 'Фильтры',
                hasChildren: true,
                items: [
                    {
                        name: 'Ulgran',
                        hasChildren: true,
                        items: [
                            { name: 'Smth', hasChildren: false, items: [] },
                            { name: 'Smth', hasChildren: false, items: [] }
                        ]
                    },
                    {
                        name: 'Vigro Mramor',
                        hasChildren: false,
                        items: []
                    }
                ]
            }
        ]
    };

    const container = document.getElementById('list-items');
    const treeMenu = new ListItems(container, catalogData);

    treeMenu.render();

    treeMenu.init();

    function ListItems(el, data) {
        this.el = el;
        this.data = data;

        this.init = function () {
            this.el.addEventListener('click', (event) => {
                const arrow = event.target.closest('[data-open]');
                if (!arrow) return;
                const parent = arrow.closest('[data-parent]');
                if (parent) {
                    this.toggleItems(parent);
                }
            });
        };

        this.render = function () {
            this.el.innerHTML = this.renderNode(this.data);
        };

        this.renderNode = function (node) {
            if (node.hasChildren && node.items && node.items.length > 0) {
                return this.renderParent(node);
            }
            return this.renderChildren(node);
        };

        this.renderParent = function (node) {
            const childrenHtml = node.items.map(item => this.renderNode(item)).join('');

            return `
                <div class="list-item list-item_open" data-parent>
                    <div class="list-item__inner">
                        <img class="list-item__arrow" src="img/chevron-down.png" alt="chevron-down" data-open>
                        <img class="list-item__folder" src="img/folder.png" alt="folder">
                        <span>${node.name}</span>
                    </div>
                    <div class="list-item__items">
                        ${childrenHtml}
                    </div>
                </div>
            `;
        };

        this.renderChildren = function (node) {
            return `
                <div class="list-item">
                    <div class="list-item__inner">
                        <!-- Невидимая заглушка или отступ вместо стрелки, чтобы иконка папки не съезжала -->
                        <span style="width: 1em; display: inline-block;"></span>
                        <img class="list-item__folder" src="img/folder.png" alt="folder">
                        <span>${node.name}</span>
                    </div>
                </div>
            `;
        };

        this.toggleItems = function (parent) {
            parent.classList.toggle('list-item_open');
        };
    }
}