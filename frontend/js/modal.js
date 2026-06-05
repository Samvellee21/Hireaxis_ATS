export function openModal(html, large=false) {
      closeModal();
      const bd=document.createElement('div');
      bd.className='modal-backdrop'; bd.id='modal-bd';
      bd.onclick=e=>{if(e.target===bd)closeModal();};
      const m=document.createElement('div');
      m.className='modal'+(large?' modal-xl':'');
      m.innerHTML=html; bd.appendChild(m);
      document.getElementById('modals').appendChild(bd);
    }

export function closeModal(){const b=document.getElementById('modal-bd');if(b)b.remove();}
