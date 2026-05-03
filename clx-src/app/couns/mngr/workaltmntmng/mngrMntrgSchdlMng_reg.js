/************************************************
 * @파일명 : mngrMntrgSchdlMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Youngtae Yoo
 * @작성일자: 2022. 6. 10. 오후 3:36:37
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
    //if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    //if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        
        if(pbSuccess){
            
            util.Msg.alert(app, "저장 하였습니다.", function(){
                
            }, '저장 안내');
        }
        
        app.close({type : "Insert"});
        
    });
    
    
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    util.Control.setReadOnly(app, false, 'grp1');
    if(voInitValue){
    	var item = voInitValue.date;
//    	var itemData = voInitValue.itemData;
    	console.log('item',item);
//    	console.log("indexSn", itemData.INDEX_SN);
        //app.lookup('dmSearch').setValue('CNSLTNT_NM',item.CNSLTNT_NM);
        app.lookup('dmSearch').setValue('MNGR_INPT_YMD',item);
//        app.lookup("dmSearch").setValue("INDEX_SN", itemData.INDEX_SN);
        //app.lookup('dmSearch').setValue('INDEX_SN',item.INDEX_SN);
    	
        util.Control.redraw(app, "grpData");
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	var btnSave = e.control;	
	
	var chkValid = app.lookup('dmSearch').getValue('CNSLTNT_ID');
    if(chkValid == undefined || chkValid == null || chkValid.trim() == ''){
        util.Msg.alert(app, "관리자 이름을 입력해주십시요.", null, null, "관리자 이름 안내");
        return;
    }
    
	doSave();	
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
	var btnClose = e.control;
	app.close();
	// {type : "btnClose"}
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){
	var comSearchInput1 = e.control;
	util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 검색", 940, 760, function(e) {
	    
        var dialog = e.control;
        var retValue = dialog.returnValue;
        console.log(retValue);
        
        /*
         * returnValue 처리
         * returnValue가 단일값인 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다.
         */
        if (!ValueUtil.isNull(retValue)) {
            
            var consttNm = retValue.getValue("FLNM");       // 상담원 이름
            
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("CNSLTNT_ID", retValue.getValue("USER_ID"));
            dmSearch.setValue("CNSLTNT_NM", retValue.getValue("FLNM"));
            
            app.lookup("comSearchInput1").value = consttNm;
			app.lookup("grpData").redraw();
        }
    });
	
}
