/**
 * Safe DOM & SVG Utilities for Petualangan Ksatria Kucing (Grade 2 SD)
 * Eliminates innerHTML sinks (preventing XSS) and adheres to DRY & SOLID principles.
 */
const Dom = {
  /**
   * Create an HTML element safely with attributes and children.
   * @param {string} tag
   * @param {Object} [attrs={}]
   * @param {Array<HTMLElement|string>|HTMLElement|string} [children=[]]
   * @returns {HTMLElement}
   */
  el(tag, attrs = {}, children = []) {
    const element = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((key) => {
        if (key.startsWith('on') && typeof attrs[key] === 'function') {
          const eventName = key.substring(2).toLowerCase();
          element.addEventListener(eventName, attrs[key]);
        } else if (key === 'className' || key === 'class') {
          element.className = attrs[key];
        } else if (key === 'style' && typeof attrs[key] === 'object') {
          Object.assign(element.style, attrs[key]);
        } else if (key === 'dataset' && typeof attrs[key] === 'object') {
          Object.keys(attrs.dataset).forEach((dKey) => {
            element.dataset[dKey] = String(attrs.dataset[dKey]);
          });
        } else if (key === 'text') {
          element.textContent = attrs[key];
        } else if (key === 'draggable') {
          const isDraggable = Boolean(attrs[key]);
          element.draggable = isDraggable;
          element.setAttribute('draggable', isDraggable ? 'true' : 'false');
        } else if (typeof attrs[key] === 'boolean') {
          element[key] = attrs[key];
          if (attrs[key]) {
            element.setAttribute(key, '');
          } else {
            element.removeAttribute(key);
          }
        } else if (attrs[key] !== null && attrs[key] !== undefined) {
          element.setAttribute(key, String(attrs[key]));
        }
      });
    }

    if (children !== null && children !== undefined) {
      const childArray = Array.isArray(children) ? children : [children];
      childArray.forEach((child) => {
        if (child === null || child === undefined) return;
        if (typeof child === 'string' || typeof child === 'number') {
          element.appendChild(document.createTextNode(String(child)));
        } else if (child instanceof Node) {
          element.appendChild(child);
        }
      });
    }

    return element;
  },

  /**
   * Create an SVG element safely with attributes and children.
   * @param {string} tag
   * @param {Object} [attrs={}]
   * @param {Array<SVGElement|string>|SVGElement|string} [children=[]]
   * @returns {SVGElement}
   */
  svgEl(tag, attrs = {}, children = []) {
    const ns = 'http://www.w3.org/2000/svg';
    const element = document.createElementNS(ns, tag);
    if (attrs) {
      Object.keys(attrs).forEach((key) => {
        if (key.startsWith('on') && typeof attrs[key] === 'function') {
          const eventName = key.substring(2).toLowerCase();
          element.addEventListener(eventName, attrs[key]);
        } else if (key === 'className' || key === 'class') {
          element.setAttribute('class', attrs[key]);
        } else if (key === 'style' && typeof attrs[key] === 'object') {
          Object.assign(element.style, attrs[key]);
        } else if (key === 'text') {
          element.textContent = attrs[key];
        } else if (attrs[key] !== null && attrs[key] !== undefined) {
          element.setAttribute(key, String(attrs[key]));
        }
      });
    }

    if (children !== null && children !== undefined) {
      const childArray = Array.isArray(children) ? children : [children];
      childArray.forEach((child) => {
        if (child === null || child === undefined) return;
        if (typeof child === 'string' || typeof child === 'number') {
          element.appendChild(document.createTextNode(String(child)));
        } else if (child instanceof Node) {
          element.appendChild(child);
        }
      });
    }

    return element;
  },

  /**
   * Safely clears all child nodes of an element.
   * @param {HTMLElement|SVGElement} element
   */
  clear(element) {
    if (!element) return;
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
  },

  /**
   * Append multiple children to a parent element.
   * @param {HTMLElement|SVGElement} parent
   * @param {...(Node|string|number)} children
   */
  append(parent, ...children) {
    if (!parent) return;
    children.forEach((child) => {
      if (child === null || child === undefined) return;
      if (typeof child === 'string' || typeof child === 'number') {
        parent.appendChild(document.createTextNode(String(child)));
      } else if (child instanceof Node) {
        parent.appendChild(child);
      }
    });
  }
};

