/************************************************
 * @파일명 : MemberSecondConsent2.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 5. 20. 오후 2:20:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
	});
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		}
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup() {
    
    var initValue = "";
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberSecondConsent3", "개인정보 수집 재동의" , 940, 760, function(/*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
        
        /** @type cpr.controls.MDIFolder */
        var mdiCn = app.getRootAppInstance().lookup("mdiCn");
        var appId = app.id;
        if (appId.indexOf("$") > -1) {
            appId = appId.substring(0, appId.lastIndexOf("$"));
        }
        var vcFindItem = mdiCn.findItemWithAppID(appId);
        mdiCn.close(vcFindItem);
            
    }, initValue);
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
//	// 화면 구성시 필요한 데이터 조회
//	util.Submit.send(app, "subOnload", function(pbSuccess){
//		if(pbSuccess){
//			
//		}
//	});
	
	openDetailPopup();
	
}

