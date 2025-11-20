
const url = 'https://jsonplaceholder.typicode.com/photos';


let objects = [];          
let currentMode = 'create'; 


window.onload = function () {
    $('#popUp').dialog({
        autoOpen: false,
        modal: true,
        width: 450
    });
    $('#btnNuevo').on('click', function () {
        openDialogForCreate();
    });
    $('#btnGuardar').on('click', function () {
        saveObject();
    });
    getObjects();
};


function loadObjects() {
    return new Promise(function (resolve, reject) {
        var request = new XMLHttpRequest();
        request.open('GET', url + '?_limit=10');
        request.responseType = 'json';
        request.onload = function () {
            if (request.status === 200) {
                resolve(request.response);
            } else {
                reject(Error(request.statusText));
            }
        };
        request.onerror = function () {
            reject(Error('Error: error de red.'));
        };
        request.send();
    });
}

function addObject(object) {
    return new Promise(function (resolve, reject) {
        var request = new XMLHttpRequest();
        request.open('POST', url);
        request.setRequestHeader('Content-Type', 'application/json; charset=UTF-8');
        request.responseType = 'json';
        request.onload = function () {
            if (request.status === 201 || request.status === 200) {
                resolve(request.response);
            } else {
                reject(Error(request.statusText));
            }
        };
        request.onerror = function () {
            reject(Error('Error: error de red.'));
        };
        request.send(JSON.stringify(object));
    });
}

function removeObject(id) {
    return new Promise(function (resolve, reject) {
        var request = new XMLHttpRequest();
        request.open('DELETE', url + '/' + id);
        request.onload = function () {
            if (request.status === 200 || request.status === 204) {
                resolve();
            } else {
                reject(Error(request.statusText));
            }
        };
        request.onerror = function () {
            reject(Error('Error: unexpected network error.'));
        };
        request.send();
    });
}

function modifyObject(object) {
    return new Promise(function (resolve, reject) {
        var request = new XMLHttpRequest();
        request.open('PUT', url + '/' + object.id);
        request.setRequestHeader('Content-Type', 'application/json; charset=UTF-8');
        request.responseType = 'json';
        request.onload = function () {
            if (request.status === 200) {
                resolve(request.response);
            } else {
                reject(Error(request.statusText));
            }
        };
        request.onerror = function () {
            reject(Error('Error: error de red.'));
        };
        request.send(JSON.stringify(object));
    });
}


function getObjects() {
    loadObjects()
        .then(response => {
            objects = response; 
            renderTable();
        })
        .catch(reason => {
            console.error(reason);
            alert('No se pudieron cargar las fotos.');
        });
}

function saveObject() {
    const idValue = $('#inputId').val();

    const object = {
        albumId: Number($('#inputAlbumId').val()),
        title: $('#inputTitulo').val(),
        url: $('#inputUrl').val(),
        thumbnailUrl: $('#inputThumb').val()
    };

    if (idValue) {
        object.id = Number(idValue);
        updateObject(object);
    } else {
        addObject(object)
            .then(created => {
                objects.push(created);
                renderTable();
                $('#popUp').dialog('close');
                clearForm();
            })
            .catch(err => {
                console.error(err);
                alert('No se pudo crear la foto.');
            });
    }
}

function deleteObject(object) {
    if (!object || !object.id) return;

    if (!confirm('¿Seguro que querés borrar la foto ' + object.id + '?')) {
        return;
    }

    removeObject(object.id)
        .then(() => {
            objects = objects.filter(o => o.id !== object.id);
            renderTable();
        })
        .catch(err => {
            console.error(err);
            alert('No se pudo borrar la foto.');
        });
}

function updateObject(object) { 
    if (object.id > 5000) {    
        const index = objects.findIndex(o => o.id === object.id);
        if (index !== -1) {
            objects[index] = { ...objects[index], ...object };
        }
        renderTable();
        $('#popUp').dialog('close');
        clearForm();
        return;
    }

    modifyObject(object)
        .then(updated => {
            const index = objects.findIndex(o => o.id === updated.id);
            if (index !== -1) {
                objects[index] = updated;
            }
            renderTable();
            $('#popUp').dialog('close');
            clearForm();
        })
        .catch(err => {
            console.error(err);
            alert('No se pudo modificar la foto.');
        });
}



function renderTable() {
    const $tbody = $('#photosBody');
    $tbody.empty();

    objects.forEach(obj => {
        const $tr = $('<tr></tr>');

        $tr.append('<td>' + obj.id + '</td>');
        $tr.append('<td>' + obj.albumId + '</td>');
        $tr.append('<td>' + obj.title + '</td>');
        $tr.append('<td><img src="' + obj.thumbnailUrl + '" alt="thumb" style="max-width:60px;"></td>');

        const $tdAcciones = $('<td></td>');

        const $btnEditar = $('<button>Editar</button>').on('click', function () {
            openDialogForEdit(obj);
        });

        const $btnBorrar = $('<button>Borrar</button>').on('click', function () {
            deleteObject(obj);
        });

        $tdAcciones.append($btnEditar).append(' ').append($btnBorrar);

        $tr.append($tdAcciones);
        $tbody.append($tr);
    });
}

function openDialogForCreate() {
    currentMode = 'create';
    clearForm();
    $('#popUp').dialog('option', 'title', 'Nueva foto');
    $('#popUp').dialog('open');
}

function openDialogForEdit(obj) {
    currentMode = 'edit';
    $('#inputId').val(obj.id);
    $('#inputAlbumId').val(obj.albumId);
    $('#inputTitulo').val(obj.title);
    $('#inputUrl').val(obj.url);
    $('#inputThumb').val(obj.thumbnailUrl);

    $('#popUp').dialog('option', 'title', 'Editar foto');
    $('#popUp').dialog('open');
}

function clearForm() {
    $('#inputId').val('');
    $('#inputAlbumId').val('');
    $('#inputTitulo').val('');
    $('#inputUrl').val('');
    $('#inputThumb').val('');
}


