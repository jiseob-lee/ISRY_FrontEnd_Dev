/************************************************
 * @파일명 : MemberJoin4.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 3. 29. 오전 9:50:59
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
 * 목록 데이터 조회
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
 * 데이터 저장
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
function openDetailPopup(){
    
    var initValue = "";
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
	
    var div1 = $('section.join-pop').closest('div');
    div1.css("display", "inline-block");
    
    var div2 = div1.parent();
    div2.css("display", "inline-block");
    
    //$(".join-pop .layer-wrap").css("width", "900px");
    $(".join-pop .layer-wrap").css("overflow-y", "hidden");
}


var check = false;

/*
 * "동의" 버튼(btnAgree)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAgreeClick(e){
	//var btnAgree = e.control;
	
    var rdb2 = $("#F").is(':checked') ? "Y" : $("#G").is(':checked') ? "N" : "";
    var rdb15 = $("#H").is(':checked') ? "Y" : $("#I").is(':checked') ? "N" : "";
	var rdb8 = $("#J").is(':checked') ? "Y" : $("#K").is(':checked') ? "N" : "";
	
	if (rdb2 != "Y") {
		util.Msg.alert(app, "개인정보 수집·이용 내역에 동의해 주시기 바랍니다.", null, function(){
            $("#F").focus();
        });
	} else if (rdb15 != "Y") {
		util.Msg.alert(app, "개인정보 제3자 제공내역에 동의해주시기 바랍니다.", null, function(){
            $("#H").focus();
        });
	} else if (rdb8 != "Y") {
	    util.Msg.alert(app, "개인정보보호 및  정보보호 서약에 동의해주시기 바랍니다.", null, function(){
            $("#J").focus();
        });
	} else {
	
        var dmReconsent = app.lookup("dmReconsent");
        
        // 개인정보수집이용동의서필수정보수집이용동의여부
        dmReconsent.setValue("PRVC_CLCT_UTZTN_WRTCNS_ESNTL_INFO_CLCT_UTZTN_AGRE_YN", rdb2);
        
        // 개인정보수집이용동의서선택정보수집이용동의여부
        dmReconsent.setValue("PRVC_CLCT_UTZTN_WRTCNS_CHC_INFO_CLCT_UTZTN_AGRE_YN", rdb15);
        
        // 개인정보제3자제공동의여부
        dmReconsent.setValue("SCURTY_WROA_AGRE_YN", rdb8);
        
        util.Submit.send(app, "subSaveReconsent", function(pbSuccess) {
            if (pbSuccess) {
	   			util.Msg.alert(app, "재동의 처리가 되었습니다.", null, function(){
					 check = true;
					app.close();
				 });
            }
        });
	}
}

/*
 * 루트 컨테이너에서 before-unload 이벤트 발생 시 호출.
 * 앱이 언로드되기 전에 발생하는 이벤트 입니다. 취소할 수 있습니다.
 */
function onBodyBeforeUnload(e){
	
	//if (check) {
		//app.close();
	//} else {
		//onBtnAgreeClick();
	//}
	
	//e.preventDefault();
}
