/************************************************
 * T14679.js
 * Created at 2022. 10. 24. 오후 2:05:47.
 *
 * @author jykim
 ************************************************/

var MIN_SIZE = 50;
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
	var start;
	var vcOpt = app.lookup("opt");
	
	new cpr.controls.DragSource(vcOpt, {
		onDragStart: function(context) {
			start = vcOpt.getParent().getOffsetRect();
		},
		onDragMove: function(context) {
			var newBounds = start.getCopy();
			var delta = context.dragDelta;
			
			// 최소 사이즈 50px로 설정
			if (newBounds.height - delta.height < MIN_SIZE) {
				newBounds.top += MIN_SIZE;
				newBounds.height = MIN_SIZE;
				
			} else {
				newBounds.top += delta.height;
				newBounds.height -= delta.height;
			}
			
			app.getContainer().replaceConstraint(vcOpt.getParent(), {
				left: newBounds.left + "px",
				top: newBounds.top + "px",
				width: newBounds.width + "px",
				height: newBounds.height + "px"
			});
		}
	});
}
