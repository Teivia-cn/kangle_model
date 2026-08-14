function chche_checkon(val)
{
	var data = 'status=' + val;
	functoin_checkon('?c=cache&a=cacheCheckOn',data);
}
function cache_add()
{
	var mode = $("#mode").val();
	var cache_value = $("#cache_value").val();
	var max_age = $("#max_age").val();
	if (max_age == "") { return showAlert("缓存时间不能为空"); }
	if (cache_value == "") { return showAlert("值不能为空"); }
	var s = $("#static").attr('checked');
	if (s != 'checked') { s = ""; } else { s = 1; }
	$.ajax({
		type: "POST", url: "?c=cache&a=cacheAdd",
		data: "mode=" + mode + "&cache_value=" + cache_value + "&max_age=" + max_age + "&static=" + s,
		success: function(msg){ if (msg != "成功"){ showAlert(msg); } window.location.reload(); },
		complete: function(msg){ show_sync(); }
	});
}
function close_msg() { document.getElementById('msg').style.display='none'; }
function showModalHelp(title, content) {
	var overlay = document.createElement('div');
	overlay.className = 'modal-overlay';
	overlay.style.display = 'flex';
	overlay.onclick = function(e) { if (e.target === this) overlay.remove(); };
	var box = document.createElement('div');
	box.className = 'modal-box';
	box.onclick = function(e) { e.stopPropagation(); };
	box.innerHTML = '<div class="modal-title">' + title + '</div>'
		+ '<div style="font-size:14px;color:var(--gray-500);line-height:1.8;margin-bottom:8px;">' + content + '</div>'
		+ '<div class="modal-actions"><button class="btn btn-secondary" onclick="overlay.remove()">关闭</button></div>';
	overlay.appendChild(box);
	document.body.appendChild(overlay);
}
function pro_msg(val)
{
	var content = "";
	if (val == 'url') { content = "不能多个，可以用正则表示，如：<div style=\"margin-top:10px;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #e5e7eb;font-family:Consolas,monospace;\">http://www.baidu.com/.*</div>"; }
	if (val == 'file_ext') { content = "可以添加多个，如：<div style=\"margin-top:10px;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #e5e7eb;font-family:Consolas,monospace;\">php|asp|jsp</div>"; }
	if (val == 'content-type') { content = "不能多个，可以用正则表示，如：<div style=\"margin-top:10px;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #e5e7eb;font-family:Consolas,monospace;\">text/ht*,text/*</div>"; }
	if (content) showModalHelp('小纸条', content);
}
function cache_del(id)
{
	showConfirm("确定要删除?", function() {
		$.ajax({
			type:'POST', url:'?c=cache&a=cacheDel', data:'id=' + id,
			success:function(msg) { if (msg != "成功") { return showAlert(msg); } window.location.reload(); },
			complete: function(msg){ show_sync(); }
		});
	});
}