
var util = createCommonUtil();

/**
* UDC 내의 컨트롤의 접근을 위해 앱인스턴스를 반환한다. 
* @return app;
*/
exports.getUDCApp = function(){
	return app;
}
 
/*
 * "확인" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnConfirmClick(/* cpr.events.CMouseEvent */ e){
	app.dispatchEvent(new cpr.events.CUIEvent("close"));
	app.dispose();
}


/*
 * "취소" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancleClick(/* cpr.events.CMouseEvent */ e){	
	app.dispatchEvent(new cpr.events.CUIEvent("cancel"));
	app.dispose();
}


/**
 * 
 * @param pText 실제 텍스트 값을 입력  ('\n'이후는  다음 행에 표시됨. )
 */
exports.setMsgText = function(pText){
	app.lookup("optMsg").value = pText;	
}

/**
 * 
 * @param pMsgId String language.json파일에서 사용한 id를 파람으로 적용 ( ex."ALT-CM0005")
 */
exports.setMsgTextById = function(pMsgId){
	app.lookup("optMsg").value = cpr.I18N.INSTANCE.message(pMsgId);
}



/*
 * Body에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
        
    var vsType = app.getAppProperty("type");
    
    if(vsType == "alert"){
        app.lookup("btnCancle").focus();
    } else {
        app.lookup("btnConfirm").focus();
    }
	
}



/**
 * 
 * @param pText 실제 텍스트 값을 입력  ('\n'이후는  다음 행에 표시됨. )
 */
exports.setMsgTitle = function(psTitle){
	if(psTitle) {
		app.lookup("title").value = psTitle;
	}
}

exports.setErrorNo = function(psErrorNo){
    //console.log("setErrorNo", psErrorNo);
    if(psErrorNo) {
        var dmErrorNo = app.lookup("dmErrorNo");
        dmErrorNo.setValue("errorNo", psErrorNo);
    }
}


/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn1 = e.control;
	
	e.stopPropagation();	// 클릭이벤트 추가 전파방지를 위해 추가 
	app.dispatchEvent(new cpr.events.CUIEvent("cancel"));
	app.dispose();
}

/*
 * "에러 상세" 버튼(btnViewError)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnViewErrorClick(e){
    var btnViewError = e.control;
    
    var LOG_MNG_NO = app.lookup("dmErrorNo").getValue("errorNo");
    
    //console.log("LOG_MNG_NO", LOG_MNG_NO);
    
    var initValue = { "LOG_MNG_NO" : Number(LOG_MNG_NO) };
        
    util.Dialog.open(app, "app/itgcms/sysmgmt/06_log/LogViewErrorDetail", "에러 상세 조회" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
