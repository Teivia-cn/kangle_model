function rewrite_add()
{
	var code = $("#code").val();
	var dst = $("#dst").val();
	var host = $("#host").val();
	if (host == "") { return showAlert("域名不能为空"); }
	if (dst == "") { return showAlert("跳转域名不能为空"); }
	if (code == "") { code = 301; }
	$.ajax({
		type: 'POST', url:'?c=rewrite&a=rewriteAdd', data:'host=' + host + '&dst=' + dst + '&code=' + code,
		success:function(msg) {
			if (msg != "成功") { showAlert(msg); }
			window.location.reload();
		}
	});
}
function rewrite_del(id)
{
	showConfirm("确定要删除?", function() {
		$.ajax({
			type:'POST', url:'?c=rewrite&a=rewriteDel', data:'id=' + id,
			success:function(msg) {
				if (msg != "成功") { return showAlert(msg); }
				window.location.reload();
			}
		});
	});
}
function help()
{
	var overlay = document.createElement('div');
	overlay.className = 'modal-overlay';
	overlay.style.display = 'flex';
	overlay.onclick = function(e) { if (e.target === this) overlay.remove(); };
	var box = document.createElement('div');
	box.className = 'modal-box';
	box.onclick = function(e) { e.stopPropagation(); };
	box.innerHTML = '<div class="modal-title">帮助演示</div>'
		+ '<div style="font-size:14px;color:var(--gray-500);line-height:1.8;margin-bottom:16px;">可以将一个域名做301/302跳转到另外一个域名。</div>'
		+ '<div class="modal-actions"><button class="btn btn-primary" onclick="example();overlay.remove()">填入示例</button><button class="btn btn-secondary" onclick="overlay.remove()">关闭</button></div>';
	overlay.appendChild(box);
	document.body.appendChild(overlay);
}
function example()
{
	document.getElementById('host').value = 'www.kanglesoft.com';
	document.getElementById('dst').value = 'kanglesoft.com';
}
function close_msg()
{
	document.getElementById('msg').style.display='none';
}
