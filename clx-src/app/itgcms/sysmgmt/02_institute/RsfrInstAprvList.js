/************************************************
 * @파일명 : RsfrInstAprv.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 1. 3. 오후 4:54:30
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)            
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월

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
			}else if(psStatus == "aprv"){
                /* 승인처리 되었습니다.*/
				util.Msg.notify(app, "승인처리 되었습니다.");
			}else if(psStatus == "back"){
                /* 승인처리 되었습니다.*/
				util.Msg.notify(app, "반려처리 완료 되었습니다.");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
	});
}

/**
 * 데이터 저장
 * @param {String} type
 */
function doSave(type){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
//	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList(type);
		}
	});
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){

    // 버튼권한 처리
//    util.Auth.setBtnUseAuth(app, ["btnAprv"], ["btnRjct"], null, null);      
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    
		}
	});
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch();
    }
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
	
	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    
    util.DataSet.clear(app, "dsRsfrAprvMngList");
    
    onBtnSearchSearch();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    
    util.DataMap.reset(app, "dmSearch");
    util.DataSet.clear(app, "dsRsfrAprvMngList");
    
    util.Control.redraw(app, "grpSearch");       
}

/*
 * "반려" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;
    
    var grdList = app.lookup("grdList");
    var dsRsfrAprvMngList = app.lookup("dsRsfrAprvMngList");
    var dsAprvInstSave = app.lookup("dsAprvInstSave");
    dsAprvInstSave.clear();
    /* 2023-04-07 자원제공기관승인을 체크 가능하게 하여 다중승인으로 승인 및 반려가 가능하도록 변경요청*/
    var chekRowIdx = grdList.getCheckRowIndices();
    if (chekRowIdx.length <= 0) {
        var psTitle = "기관 선택";
        var psMsgId = "선택된 기관이 없습니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
        return;
    }
    
    var boSave = true;
    var initValue = new Array;
    for(var i = 0; i < chekRowIdx.length; i++){
        var initObj = new Object;
        
        var sInstNo     = dsRsfrAprvMngList.getRowData(i).INST_NO;
        var sInstNm     = dsRsfrAprvMngList.getRowData(i).INST_NM;
        var sAprvYn     = dsRsfrAprvMngList.getRowData(i).APRV_YN;
        var sAutzrId    = dsRsfrAprvMngList.getRowData(i).AUTZR_ID;
        var sFrstRgtrNm = dsRsfrAprvMngList.getRowData(i).FRST_RGTR_NM;
        
        initObj.INST_NO      = dsRsfrAprvMngList.getRowData(i).INST_NO;
        initObj.INST_NM      = dsRsfrAprvMngList.getRowData(i).INST_NM;
        initObj.FRST_RGTR_NM = dsRsfrAprvMngList.getRowData(i).FRST_RGTR_NM;
        
        initValue.push(initObj);
    }
    
    if(boSave){
        util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/RsfrInstBackReason", "기관 승인 반려 사유 입력" , 640, 180, function(/*cpr.events.CUIEvent*/ e){
            
            /**@type cpr.controls.Dialog*/
            var dialog = e.control;
            var returnValue = dialog.returnValue;
            
            if (!ValueUtil.isNull(returnValue)) {
                
                console.log(returnValue);
                doList("back");
            }
        }, initValue);        
    }    
    
//    var rowIndex = grdList.getSelectedRowIndex();
//    if (rowIndex == -1) {
//        var psTitle = "기관 선택";
//        var psMsgId = "선택된 기관이 없습니다.";
//        
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
//        return;
//    }
//    var sInstNo     = dsRsfrAprvMngList.getRowData(rowIndex).INST_NO;
//    var sInstNm     = dsRsfrAprvMngList.getRowData(rowIndex).INST_NM;
//    var sAprvYn     = dsRsfrAprvMngList.getRowData(rowIndex).APRV_YN;
//    var sAutzrId    = dsRsfrAprvMngList.getRowData(rowIndex).AUTZR_ID;
//    var sFrstRgtrNm = dsRsfrAprvMngList.getRowData(rowIndex).FRST_RGTR_NM;
//    
//    var initValue = { "INST_NO" : sInstNo, "INST_NM" : sInstNm, "FRST_RGTR_NM" : sFrstRgtrNm};
//    
//    /* 반려처리기관*/
//    if(sAprvYn == "N" && sAutzrId != ''){
//        
//        var psTitle = "반려 기관";
//        var psMsgId = "반려처리된 기관입니다.";
//        
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);  
//    /* 승인처리기관*/
//    }else if(sAprvYn == 'Y'){
//        var psTitle = "승인 기관";
//        var psMsgId = "승인처리된 기관입니다.";
//        
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);        
//        
//    /* 미승인(승인자아이디 x)*/
//    }else if(sAprvYn == "N" && sAutzrId == '' || sAutzrId == 'null'){     
//    
//        util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/RsfrInstBackReason", "기관 승인 반려 사유 입력" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
//            
//            /**@type cpr.controls.Dialog*/
//            var dialog = e.control;
//            var returnValue = dialog.returnValue;
//            
//            if (!ValueUtil.isNull(returnValue)) {
//                
//                console.log(returnValue);
//                doList("back");
//            }
//                    
//        }, initValue);
//        
//    } else {
//        var psTitle = "기관 선택";
//        var psMsgId = "기관이 신청 상태가 아닙니다";
//        
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
//    }    
}

/*
 * "승인" 버튼(btnAprv)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAprvClick(e){
    var btnAprv = e.control;
    
    var grdList = app.lookup("grdList");
    var dsRsfrAprvMngList = app.lookup("dsRsfrAprvMngList");
    var dsAprvInstSave = app.lookup("dsAprvInstSave");
    dsAprvInstSave.clear();
    /* 2023-04-07 자원제공기관승인을 체크 가능하게 하여 다중승인으로 승인 및 반려가 가능하도록 변경요청*/
    var chekRowIdx = grdList.getCheckRowIndices();
    if (chekRowIdx.length <= 0) {
        var psTitle = "기관 선택";
        var psMsgId = "선택된 기관이 없습니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
        return;
    }
    
    var boSave = true;
    var instNmArr = new Array;
    for(var i = 0; i < chekRowIdx.length; i++){
        
        var sInstNo     = dsRsfrAprvMngList.getRowData(i).INST_NO;
        var sInstNm     = dsRsfrAprvMngList.getRowData(i).INST_NM;
        var sAprvYn     = dsRsfrAprvMngList.getRowData(i).APRV_YN;
        var sAutzrId    = dsRsfrAprvMngList.getRowData(i).AUTZR_ID;
        var sFrstRgtrNm = dsRsfrAprvMngList.getRowData(i).FRST_RGTR_NM;
        
        instNmArr.push(sInstNm); 
        dsAprvInstSave.insertRowData(i, true, dsRsfrAprvMngList.getRowData(i));       
    }    
    
    if(boSave){
        var psTitle = "승인처리";
        var psMsgId = ("선택하신 자원제공기관" + "을 승인처리 하시겠습니까?");
        util.Msg.confirm(app, psMsgId, null, function(){
            
            /* 확인 cabllBack*/
            doSave("aprv");
        }, function(){
            
            /* 취소 callBaclk*/
        }, psTitle, null, null);        
    }
    
//    var rowIndex = grdList.getSelectedRowIndex();
//    if (rowIndex == -1) {
//        var psTitle = "기관 선택";
//        var psMsgId = "선택된 기관이 없습니다.";
//        
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
//        return;
//    }
//    
//    var sInstNo     = dsRsfrAprvMngList.getRowData(rowIndex).INST_NO;
//    var sInstNm     = dsRsfrAprvMngList.getRowData(rowIndex).INST_NM;
//    var sAprvYn     = dsRsfrAprvMngList.getRowData(rowIndex).APRV_YN;
//    var sAutzrId    = dsRsfrAprvMngList.getRowData(rowIndex).AUTZR_ID;
//    var sFrstRgtrNm = dsRsfrAprvMngList.getRowData(rowIndex).FRST_RGTR_NM;
//    
//    var initValue = { "INST_NO" : sInstNo, "INST_NM" : sInstNm, "FRST_RGTR_NM" : sFrstRgtrNm};
//    
//    /* 반려처리기관*/
//    if(sAprvYn == "N" && sAutzrId != ''){
//        
//        var psTitle = "반려 기관";
//        var psMsgId = "반려처리된 기관입니다.";
//        
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);  
//    /* 승인처리기관*/
//    }else if(sAprvYn == 'Y'){
//        var psTitle = "승인 기관";
//        var psMsgId = "승인처리된 기관입니다.";
//        
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);        
//        
//    /* 미승인(승인자아이디 x)*/
//    }else if(sAprvYn == "N" && sAutzrId == '' || sAutzrId == 'null'){ 
//    
//        util.DataMap.setValue(app, "dmSearch", "INST_NO", sInstNo);
//        
//        var psTitle = "승인처리";
//        var psMsgId = (sInstNm + "(은/는) 승인 처리 하시겠습니까?");
//        util.Msg.confirm(app, psMsgId, null, function(){
//            
//            /* 확인 cabllBack*/
//            doSave("aprv");
//        }, function(){
//            
//            /* 취소 callBaclk*/
//        }, psTitle, null, null);
//    }     
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    onBtnSearchSearch();    
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
 */
function onGrdListRowCheck(e){
    var grdList = e.control;
    
    var dsAprvInst = app.lookup("dsAprvInstSave");
    var rowIndex   = grdList.getSelectedRowIndex();
    var rowData    = grdList.getRow(rowIndex).getRowData();
    
    dsAprvInst.insertRowData(rowIndex, true, rowData);
}

/*
 * 그리드에서 row-uncheck 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
 */
function onGrdListRowUncheck(e){
    var grdList = e.control;
    
    var dsAprvInst = app.lookup("dsAprvInstSave");    
    var rowIndex   = grdList.getSelectedRowIndex();
    var rowData    = grdList.getRow(rowIndex).getRowData();
    
    dsAprvInst.realDeleteRow(rowIndex);
}

