function antisql_checkon(val)
{
	var data = 'status=' + val;
	functoin_checkon('?c=antisql&a=antisqlCheckOn',data);
}
function antisql_del(id)
{
	showConfirm("确定要删除?", function() {
		$.ajax({
			type: "POST", url:'?c=antisql&a=antisqlDel&id=' + id,
			success: function(msg) {
				if(msg != "成功") { return showAlert(msg); }
				window.location.reload();
			},
			complete: function(msg){ show_sync(); }
		});
	});
}
function antisql_add()
{
	var param = $("#param").val();
	if (param == "") { return showAlert("参数值不能为空"); }
	var charset = $("#charset").val();
	$.ajax({
		type: "POST", url: '?c=antisql&a=antisqlAdd',
		data: "param_value=" + param + "&charset=" + charset,
		success: function(msg) {
			if(msg != "成功") { return showAlert(msg); }
			window.location.reload();
		},
		complete: function(msg){ show_sync(); }
	});
}
function close_msg() { document.getElementById('msg').style.display='none'; }
function copy_code()
{
	document.getElementById('param').value = "'.*[; ]?((or)|(insert)|(select)|(union)|(update)|(delete)|(replace)|(create)|(drop)|(alter)|(grant)|(load)|(show)|(exec))[\\s(].*(exec|insert|truncate|char|declare|union|replace|alter|grant|etc/|win.ini)+.*";
	close_msg();
}
function piao_msg()
{
	var overlay = document.createElement('div');
	overlay.className = 'modal-overlay';
	overlay.style.display = 'flex';
	overlay.onclick = function(e) { if (e.target === this) overlay.remove(); };
	var box = document.createElement('div');
	box.className = 'modal-box';
	box.onclick = function(e) { e.stopPropagation(); };
	var code = "'.*[; ]?((or)|(insert)|(select)|(union)|(update)|(delete)|(replace)|(create)|(drop)|(alter)|(grant)|(load)|(show)|(exec))[\\s(].*(exec|insert|truncate|char|declare|union|replace|alter|grant|etc/|win.ini)+.*";
	var html = '<div class="modal-title">正则示例</div>'
		+ '<div style="font-size:14px;color:var(--gray-500);line-height:1.8;margin-bottom:12px;">如需防 SQL 注入，可使用以下正则：</div>'
		+ '<div style="padding:12px 14px;border-radius:12px;background:#0f172a;color:#dbeafe;font-family:Consolas,monospace;font-size:12px;word-break:break-all;margin-bottom:16px;">' + escapeHtml(code) + '</div>'
		+ '<div class="modal-actions"><button class="btn btn-primary" onclick="copy_code();overlay.remove()">复制代码</button><button class="btn btn-secondary" onclick="overlay.remove()">关闭</button></div>';
	box.innerHTML = html;
	overlay.appendChild(box);
	document.body.appendChild(overlay);
}
function escapeHtml(str) { return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
