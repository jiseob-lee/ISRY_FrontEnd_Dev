/************************************************
 * @파일명 : recipiPreconList.js
 * @프로그램명 :  
 * @작성자 : Gyu.Ha.Baek
 * @작성일자: 2023. 07. 24. 오후 13:00:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * 2023-07-27 Paging 처리 방식 변경 (강화영 수석 :기존 페이징 방식에 문제 있어서 사용 권유하지않는다고 함, 후속 작업자 참고 바람)
 * 2023-08-08 고객요청에 의한 조회 검색 내용 정리
 * [2023-08-30, Gyu.Ha.Baek] PRE 반영
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
//=================================================================================
// [Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 조회조건에 EnterKey 활성화
    util.Group.initSearchBox(app, "grpSearch");
    
    // 목록 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {

            doList();
            
        }
        
    });
    
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    // 정지,상실,만료구분 콤보박스 필터링 처리
//    var condition = "CMMNS_CD_VALUE == '03' || CMMNS_CD_VALUE == '05' || CMMNS_CD_VALUE == '06'"
//    /** @type cpr.controls.ComboBox */
//    var cmb2 = app.lookup("cmb2");    
//    if (!ValueUtil.isNull(condition)) {
//        cmb2.setFilter(condition);
//    } else {
//        cmb2.clearFilter();
//    }
    
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
//		    console.log("result ::: ", app.lookup("dsList").getRowDataRanged())
		    // 그리드 내용이 존재할 경우 첫번째 로우 기본 선택
            if(app.lookup("dsList").getRowCount() > 0){
                util.Grid.selectRow(app, "grdList", 0);
            }
		}
	});
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    util.DataMap.reset(app, "dmSearch");
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;  
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {            
            util.Msg.notify(app, "INF-M001");
        }
    });
    
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(e){
    var grdList = e.control;    
    // 선택된 로우의 데이터를 조회하게 저장
//    console.log("grd ::: ", grdList.getSelectedRow().getRowData())
}

///*
// * 서치 인풋에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onSearchinputAddr3Click(e){
//    var searchinputAddr3 = e.control;
//    // 지자체 정보 등을 나오게 하려면 지자체 청소년 안전망 (U01) 부여, 아닐 경우 업무 코드 변경할 것
//    var initValue = {
//        "LINK_UNT_TASKWK_SE_CD" : "U01"    
//    }
//    
//    util.Dialog.open(app, "app/itgcms/syscmmn/popup/ResrceOrganizationView", "수당지급지자체 조회", 1200, 600, function(e) {
//        var dialog = e.control;
//        var voReturnVal = dialog.returnValue;
//        if(!ValueUtil.isNull(voReturnVal)){
//            app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_LCGOV_NM", voReturnVal.getValue("INST_NM")); //담당기관명
//            app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_LCGOV_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
//            // 새로고침
//            app.lookup("searchinputAddr3").redraw();
//        }
//    }, initValue);
//}
//
///*
// * 서치 인풋에서 clear 이벤트 발생 시 호출.
// * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
// */
//function onSearchinputAddr3Clear(e){
//    var searchinputAddr3 = e.control;
//    app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_LCGOV_NM", "");
//    app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_LCGOV_NO", "");
//    // 새로고침
//    app.lookup("searchinputAddr3").redraw();
//}
//
///*
// * 서치 인풋에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onSearchinputAddr5Click(e){
//    var searchinputAddr5 = e.control;
//    // 지자체 정보 등을 나오게 하려면 지자체 청소년 안전망 (U01) 부여, 아닐 경우 업무 코드 변경할 것
//    var initValue = {
//        "LINK_UNT_TASKWK_SE_CD" : "U01"    
//    }
//    
//    util.Dialog.open(app, "app/itgcms/syscmmn/popup/ResrceOrganizationView", "수당지급변경지자체 조회", 1200, 600, function(e) {
//        var dialog = e.control;
//        var voReturnVal = dialog.returnValue;
//        if(!ValueUtil.isNull(voReturnVal)){
//            app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_BFE_LCGOV_NM", voReturnVal.getValue("INST_NM")); //담당기관명
//            app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_BFE_LCGOV_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
//            // 새로고침
//            app.lookup("searchinputAddr5").redraw();
//        }
//    }, initValue);
//}
//
///*
// * 서치 인풋에서 clear 이벤트 발생 시 호출.
// * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
// */
//function onSearchinputAddr5Clear(e){
//    var searchinputAddr5 = e.control;
//    app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_BFE_LCGOV_NM", "");
//    app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_BFE_LCGOV_NO", "");
//    // 새로고침
//    app.lookup("searchinputAddr5").redraw();
//}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr2Click(e){
    var searchinputAddr2 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "담당자 조회", 940, 760, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;            
            app.lookup("dmSearch").setValue("PIC_ENFSN_NM", returnValue.getValue("FLNM"));        //담당자명
            app.lookup("dmSearch").setValue("PIC_ENFSN_NO", returnValue.getValue("MEMBER_NO"));   //담당자번호
            app.lookup("dmSearch").setValue("PIC_INST_NM", returnValue.getValue("INST_NM"));      //담당기관명
            app.lookup("dmSearch").setValue("PIC_INST_NO", returnValue.getValue("INST_NO"));      //담당기관번호            
            app.lookup("dmSearch").setValue("PIC_TELNO", returnValue.getValue("WRD_TELNO"));      //담당자전화번호
            // 새로고침
            app.lookup("searchinputAddr2").redraw();
            app.lookup("searchinputAddr4").redraw();
            
        }
        
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr2Clear(e){
    var searchinputAddr2 = e.control;
    app.lookup("dmSearch").setValue("PIC_ENFSN_NM", "");
    app.lookup("dmSearch").setValue("PIC_ENFSN_NO", "");
    app.lookup("dmSearch").setValue("PIC_INST_NM", "");
    app.lookup("dmSearch").setValue("PIC_INST_NO", "");
    app.lookup("dmSearch").setValue("PIC_TELNO", "");
    // 새로고침
    app.lookup("searchinputAddr2").redraw();
    app.lookup("searchinputAddr4").redraw();
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr4Clear(e){
    var searchinputAddr4 = e.control;
    app.lookup("dmSearch").setValue("PIC_INST_NM", ""); //담당기관명
    app.lookup("dmSearch").setValue("PIC_INST_NO", ""); //담당기관번호
    app.lookup("searchinputAddr4").tooltip = "";
    // 새로고침
    app.lookup("searchinputAddr4").redraw();
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchinputAddr4Search(e){
    var searchinputAddr4 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {
    var dialog = e.control;
    var voReturnVal = dialog.returnValue;
    if(!ValueUtil.isNull(voReturnVal)){
        app.lookup("dmSearch").setValue("PIC_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명
        app.lookup("dmSearch").setValue("PIC_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
        // 긴 텍스트를 툴팁으로 표시
        app.lookup("searchinputAddr4").tooltip = voReturnVal.getValue("INST_NM");
        // 새로고침
        app.lookup("searchinputAddr4").redraw();
    }
});
}
