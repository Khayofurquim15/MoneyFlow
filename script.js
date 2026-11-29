const formMov = document.getElementById('formMov');
const listaMov = document.getElementById('listaMov');
const divSaldo = document.getElementById('saldoTotal');
const divReceita = document.getElementById('receitaTotal');
const divDespesa = document.getElementById('despeTotal');
const selCat = document.querySelector('select[name="selCategoria"]');

let movimentacoes = []; // ARRAY PRINCIPAL DAS MOVIMENTAÇÕES //

formMov.addEventListener('submit', (evento)=> { // CHAMA O BOTAO PARA ADICIONAR A MOVIMENTAÇÃO //

    evento.preventDefault(); // IMPEDE QUE A PAGINA RECARREGUE //

    const nomeMov = document.getElementById('nomeMov');
    const valorMov = document.getElementById('valorMov');
    const categMov = document.querySelector('select[name="categoria"]');
    const tipoMov = document.querySelector('input[name="tipos"]:checked');

    const movimentacao = { // OBJETO COM AS INFORMAÇÕES //
        id: Date.now(),
        nome: String(nomeMov.value),
        valor: Number(valorMov.value).toLocaleString('pt-br', {style:'currency',currency:'BRL'}), // CONVERTE O VALOR PARA REAL //
        tipo: String(tipoMov.value),
        categoria: String(categMov.value),
        data: new Date().toLocaleDateString("pt-BR") // PEGA A DATA ATUAL //
    };

    nomeMov.value = '';
    valorMov.value = '';

    movimentacoes.push(movimentacao);
    salvarMov();
    carregarMov();
});

function salvarMov(){ // SALVA AS MOVIMENTAÇÕES EM LOCALSTORE //
    localStorage.setItem('movimentacoes', JSON.stringify(movimentacoes));
    console.log('Movimentação salva com sucesso...');
};

function carregarMov(){ // CARREGA TUDO //
    const movSalvo = localStorage.getItem('movimentacoes');

    if(movSalvo){
        movimentacoes = JSON.parse(movSalvo);
    }else{
        movimentacoes = [];
    }

    console.log(movimentacoes);
    mostrarMov();
    verificar();
};

function mostrarMov(){ // MOSTRA TODAS AS INFORMAÇOES NA TELA //
    listaMov.innerHTML = ' ';
    divReceita.innerHTML = ' ';
    divDespesa.innerHTML = ' ';
    divSaldo.innerHTML = ' ';

    const soma = valorConv('receita') - valorConv('despesa'); // FAS A CONTA TOTAL //

    divSaldo.innerHTML = ` ${soma.toLocaleString('pt-br', {style:'currency',currency:'BRL'}).replace("-", "")} `;

    divReceita.innerHTML = `+ ${valorConv('receita').toLocaleString('pt-br', {style:'currency',currency:'BRL'})} `;

    divDespesa.innerHTML = `- ${valorConv('despesa').toLocaleString('pt-br', {style:'currency',currency:'BRL'})} `;

    const categoria = String(selCat.value);
    let arrayFiltrado = movimentacoes.filter( move => move.categoria == categoria); // FILTRA AS CATEGORIAS//

    if( categoria  == 'todos'){ // DEIXA TODOS OS TIPOS //
        arrayFiltrado = movimentacoes

    }else if(categoria == 'receita' || categoria == 'despesa'){ // FILTRA DESPESA OU RECEITA //
        arrayFiltrado = movimentacoes.filter( move => move.tipo == categoria);
    }else{

    };

    arrayFiltrado.forEach(mov => { // CRIA CADA ELEMENTO DA LISTA //

        if(mov.tipo == 'receita'){ // APENAS RECEITAS //
            listaMov.innerHTML += `
                    <li onclick="maisInfo()" >

                        <div class="bloco-lista" >

                            <div class="container" >

                                <div class="indicador-bom" ><i class="fa-solid fa-circle-up"></i> </div> 

                                <div class="bloco" >
                                    <p>${mov.nome}</p> 
                                    <p> ${mov.data} </p> 
                                </div> 

                            </div>

                            <p>+ ${mov.valor}</p>
                            <button onclick="verMais(${mov.id})" ><i class="fa-solid fa-bars"></i></button>

                        </div>

                        <div class="bloco-saibaMais" id="${mov.id}" >
                            <button onclick="excluirMov(${mov.id})" >Excluir</button>
                            <button>Em breve</button>
                        </div>
                    </li>
            `;

        }else if(mov.tipo == 'despesa'){ // APENAS DESPESAS //
            listaMov.innerHTML += `
                    <li onclick="maisInfo()">

                        <div class="bloco-lista" >

                            <div class="container" >

                                <div class="indicador-ruim" ><i class="fa-solid fa-circle-down"></i></div>

                                <div class="bloco" >
                                    <p> ${mov.nome} </p> 
                                    <p> ${mov.data} </p>
                                </div>
                            
                            </div>    
                            
                            <p>- ${mov.valor} </p>
                            <button onclick="verMais(${mov.id})" ><i class="fa-solid fa-bars"></i></button>

                        </div>

                        <div class="bloco-saibaMais" id="${mov.id}" >
                            <button onclick="excluirMov(${mov.id})" >Excluir</button>
                            <button>Em breve</button>
                        </div>
                    </li>            
            `;

        }else{
            console.log('error...');
        }
    });
};

function excluirMov(idMov){ // REMOVE A MOVIMENTAÇÃO //
    movimentacoes = movimentacoes.filter(mov => mov.id !== idMov);
    salvarMov();
    carregarMov();
    console.log('Movimentação excluida com sucesso...');
};

function verMais(idDiv){ // BOTAO PARA VER MAIS INFORMAÇÕES //
    const divMais = document.getElementById(idDiv);

    if(divMais.style.display == 'flex'){
        divMais.style.display = 'none';

    }else{
        divMais.style.display = 'flex';
    };
};

function valorConv(nome){ // FAZ O SALDO TOTAL //

    const arrayLimpo = movimentacoes.filter(mov => mov.tipo == nome);

    const total = arrayLimpo.reduce((acc, move)=> {

        const valorForm = move.valor;
        const valorLimpo = valorForm // CONVERTE O VALOR DE REAL PARA VALOR NUMERICO //
        .replace("R$", "")
        .replace(/\s/g, "")
        .replace(/\./g, "")
        .replace(",", ".");

        return acc + Number(valorLimpo);
    }, 0);
    return total;
};

function verificar(){ // VERIFICA SE A DESPESA É MAIOR QUE O SALDO //
    const soma = valorConv('receita') - valorConv('despesa');

    if(soma < 0){
        console.log('[ERROR]');        
        window.alert('[ERROR] valor insuficiente!');

        const itemError = movimentacoes.at(-1).id;
        excluirMov(itemError); // REMOVE A DESPESA INCORRETA //

    }else if(soma >= 0){
        console.log('Status, tudo ok.');
    };
};

selCat.addEventListener('mouseleave', ()=>{ // ATUALIZA A LISTA A CADA CATEGORIA MODIFICADA //
    mostrarMov()
});

carregarMov(); // CARREGA TUDO //