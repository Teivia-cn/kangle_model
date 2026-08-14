function banip_add()
{
	var ip = $("#ip").val();
	var life_time = $("#life_time").val();
	if (ip == ""){
		return showAlert("IP不能为空");
	}
	$.ajax({
		type:'post',
		url:'?c=banip&a=addBanip',
		data:'ip=' + ip + '&life_time= ' + life_time,
		success:function(msg) {
			if (msg != "成功"){
				showAlert(msg);
			}
			window.location.reload();
		},
		complete: function(msg){
			show_sync();
		}
	});
}
function banip_del(id)
{
	showConfirm("确定要删除?", function() {
		$.ajax({
			type:'post',
			url:'?c=banip&a=delBanip',
			data:'id=' + id,
			success:function(msg){
				if (msg != "成功") {
					showAlert(msg);
				}
				window.location.reload();
			},
			complete: function(msg){
				show_sync();
			}
		});
	});
}
function banip_checkon(val)
{
	var data = 'status=' + val;
	functoin_checkon('?c=banip&a=switchIp',data);
}
