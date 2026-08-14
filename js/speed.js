function speed_checkon(val)
{
	var data = 'status=' + val;
	functoin_checkon('?c=speed&a=speedCheckOn',data);
}
function speed_add()
{
	var mode = $("#mode").val();
	var limit = $("#limit").val();
	if (limit == "") { return showAlert("带宽值不能为空"); }
	var path = $("#path").val();
	if (path == document.getElementById("path").defaultValue) { path = ""; }
	if (mode == 'gspeed_limit' && path == "") { return showAlert("该模式目录不能为空!"); }
	var data = 'mode=' + mode + '&limit=' + limit;
	if (path != "") { data += '&path=' + path; }
	$.ajax({
		type: "POST", url: '?c=speed&a=speedAdd', data: data,
		success: function(msg) { if (msg != "成功") { showAlert(msg); } window.location.reload(); },
		complete: function(msg){ show_sync(); }
	});
}
function close_msg() { document.getElementById('msg').style.display='none'; }
function close_piao() { $.cookie('not_piao',1); close_msg(); }
function piao_msg(mode)
{
	if ($.cookie('not_piao') == 1) { return; }
	var texts = {
		speed_limit: '该模式可以将某个目录的 <strong>每次请求</strong> 进行带宽限制。',
		ip_speed_limit: '该模式可以将 <strong>每个 IP</strong> 的连接带宽进行限制。',
		gspeed_limit: '该模式可以将某个目录的 <strong>所有请求</strong> 分为一组，对这一组的总连接带宽进行限制。'
	};
	var content = texts[mode] || '错误哦!!!!!!';
	if (mode === 'ip_speed_limit') { document.getElementById('path').value = document.getElementById('path').defaultValue; }
	if (mode === 'gspeed_limit') { document.getElementById('path').value = ''; }
	var overlay = document.createElement('div');
	overlay.className = 'modal-overlay';
	overlay.style.display = 'flex';
	overlay.onclick = function(e) { if (e.target === this) overlay.remove(); };
	var box = document.createElement('div');
	box.className = 'modal-box';
	box.onclick = function(e) { e.stopPropagation(); };
	box.innerHTML = '<div class="modal-title">帮助说明</div>'
		+ '<div style="font-size:14px;color:var(--gray-500);line-height:1.8;">' + content + '</div>'
		+ '<div class="modal-actions"><button class="btn btn-secondary" onclick="overlay.remove()">关闭</button></div>';
	overlay.appendChild(box);
	document.body.appendChild(overlay);
}
function speed_del(id)
{
	showConfirm("确认要删除?", function() {
		$.ajax({
			type:'POST', url: '?c=speed&a=speedDel', data:'id=' + id,
			success:function(msg) { if (msg != "成功") { return showAlert(msg); } window.location.reload(); },
			complete: function(msg){ show_sync(); }
		});
	});
}
function check_onfocus_value(id) { document.from.path.style.color="#000000"; document.getElementById(id).value = ""; }
function check_onblur_value(id) { if (document.getElementById(id).value == "") { document.from.path.style.color="#999999"; document.getElementById(id).value = document.getElementById(id).defaultValue; } }
$(document).ready(function(){
	var limit = document.getElementById("limit");
	limit.onblur = function(){ if (isNaN(limit.value)) { showAlert("输入错误，输入值必需是数字"); } };
});