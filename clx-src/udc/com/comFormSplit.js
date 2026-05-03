/************************************************
 * comSplit.js
 * Created at 2022. 1. 05. 오전 11:36:34.
 *
 * @author You MinSang
 ************************************************/

var mnRightWitdh = "0px";
var mnOriginLeftWidth;

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
	// TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
	return "";
};

/**
 * 스플리터 컴포넌트 최소, 최대화 적용
 */
exports.clickSplitBtn = function() {
	expandCallapseGrp();
};

/**
 * left, right 영역 접고 펼치기 동작
 * @param pbOrigin
 */
function expandCallapseGrp(pbOrigin){    
    
    var voHostApp = app.getHostAppInstance();
    //우측 그룹 ID
    var vsRightGrpId = app.getAppProperty("rightGrpId");
    //좌측 그룹 ID
    var vsLeftGrpId = app.getAppProperty("leftGrpId");

    //좌측 그룹 컨트롤
    var vcLeftGrp = voHostApp.lookup(vsLeftGrpId);
    //우측 그룹 컨트롤
    var vcRightGrp = voHostApp.lookup(vsRightGrpId);

    if(ValueUtil.isNull(vsRightGrpId) || ValueUtil.isNull(vsLeftGrpId)){
        return false;
    }
    
    /**@type cpr.controls.Container*/
    var vcParentCtl = vcRightGrp.getParent();
        
    var voParentLayOut = vcParentCtl.getLayout();
    var vnRIdx = indexFnc(vcParentCtl, vsRightGrpId);
    var vnLIdx = indexFnc(vcParentCtl, vsLeftGrpId);
         
    if(voParentLayOut instanceof cpr.controls.layouts.FormLayout){
       var vaCols = voParentLayOut.getColumns();
       var vsLeftColWidth  = vaCols[vnLIdx]; 
       var vsRightColWidth = vaCols[vnRIdx]; 
       
       if(vsLeftColWidth.indexOf("px") != -1){
          var vnLeftGrpWidth = vcLeftGrp.getActualRect().width;
          vaCols[vnLIdx] = vnLeftGrpWidth + "fr";
          
          var vnRightGrpWidth = vcRightGrp.getActualRect().width;
          vaCols[vnRIdx] = vnRightGrpWidth + "fr";
              
              voParentLayOut.setColumns(vaCols);                    
           }
           
           var voConst = vcParentCtl.getConstraint(vcRightGrp);
   
           // 상세 visible 처리
       if (voParentLayOut.isColumnVisible(voConst.colIndex)) {
            
           vnRIdx.forEach(function(each){
               voParentLayOut.setColumnVisible(each, false);
           });
            
       } else {
           vnRIdx.forEach(function(each){
               voParentLayOut.setColumnVisible(each, true);
          });
      }                 
    }   
    
    
    
    app.dispatchEvent(new cpr.events.CUIEvent("clickCallFunc"));
}

/*
 * "" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClick( /* cpr.events.CMouseEvent */ e) {
	expandCallapseGrp();
}

/**
 * 스플릿 영역을 기준으로 좌측, 우측 컨트롤의 인덱스를 알아오는 함수
 * @param {String} parent 부모 컨테이너
 * @param {String} appID 좌측 또는 우측 컨트롤의 아이디
 * */
function indexFnc(parent, appID) {
	var index = null;
	var range = [];
	parent.getChildren().filter(function(each) {
		if (each.id == appID) {
			var voConst = parent.getConstraint(each);
			
			// colSpan 없는 경우
			if (voConst.colSpan == null) {
				for (var idx = voConst.colIndex; idx <= voConst.colIndex; idx++) {
		        	range.push(idx);
		      }
			} else {
				for (var idx = voConst.colIndex; idx < voConst.colIndex + voConst.colSpan; idx++) {
		        	range.push(idx);
		      }
			}
		  			
		}
	});
	return range;
}


/*
 * Body에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

	var voHostApp = app.getHostAppInstance();    
    //좌측 그룹 ID
    var vsLeftGrpId = app.getAppProperty("leftGrpId");
       
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function(){
         /**@type cpr.controls.Container*/
        var vcLeftGrp = voHostApp.lookup(vsLeftGrpId);
        var vnLeftGrpWidth = vcLeftGrp.getActualRect().width;
        
        if(vnLeftGrpWidth != 0){
            mnOriginLeftWidth = vnLeftGrpWidth;
        }        
       
    });
    
    
}

