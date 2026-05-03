/************************************************
 * @파일명 : trmnAprvAftrModifyList.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 6. 22. 오전 11:23:13
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)  
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

/* 버튼권한 제어*/
var inqUseYn = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN"); //상세조회버튼사용여부
var mngUseYn = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var regUseYn = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");    //등록버튼사용여부
var mdfUseYn = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");  //수정버튼사용여부
var delUseYn = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");    //삭제버튼사용여부

/* 버튼*/
var boInqUser = true;   /* 목록*/
var boDtlUser = true;   /* 상세*/
var boMngUser = true;   /* 관리*/
var boReqUser = true;   /* 저장*/
var boMdfUser = true;   /* 수정*/
var boDelUser = true;   /* 삭제*/
var btnUseVal = {};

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

/** 권한그룹코드 화면버튼 권한
 * @param {cpr.core.AppInstance} app 앱인스턴스 (필수)
 * @param {String} paInsertBtnId 등록버튼ID
 * @param {String} paUpdateBtnId 수정버튼ID
 * @param {String} paDeleteBtnId 삭제버튼ID
 * @param {String} paSaveBtnId   저장버튼ID
 */
function setUserBtnAuth(app, paInsertBtnId, paUpdateBtnId, paDeleteBtnId, paSaveBtnId){
    
    /* 권한코드 get*/
    
    /* 2023-02-21 YOO.CHI.HOON 버튼권한 최종*/
    boInqUser = (inqUseYn == 'Y' ? true : false);
    boDtlUser = (dtlUseYn == 'Y' ? true : false);
    boMngUser = (mngUseYn == 'Y' ? true : false);
    boReqUser = (regUseYn == 'Y' ? true : false);
    boMdfUser = (mdfUseYn == 'Y' ? true : false);
    boDelUser = (delUseYn == 'Y' ? true : false);
    
    paInsertBtnId != null ? paInsertBtnId : null;
    paUpdateBtnId != null ? paUpdateBtnId : null;
    paDeleteBtnId != null ? paDeleteBtnId : null;
    paSaveBtnId != null ? paSaveBtnId : null;
    
    /* 등록*/
    if (! ValueUtil.isNull(paInsertBtnId)) {
        if (! boReqUser) util.Control.setVisible(app, false, paInsertBtnId);
    }
    /* 저장*/
    if (! ValueUtil.isNull(paSaveBtnId)) {
        if (! boReqUser) util.Control.setVisible(app, false, paSaveBtnId);
    }
    /* 수정*/
    if (! ValueUtil.isNull(paUpdateBtnId)) {
        if (! boMdfUser) util.Control.setVisible(app, false, paUpdateBtnId);
    }
    /* 삭제*/
    if (! ValueUtil.isNull(paDeleteBtnId)) {
        if (! boDelUser) util.Control.setVisible(app, false, paDeleteBtnId);
    }
    
 btnUseVal = {
            "INQ_BUTTON_USE_YN"     : inqUseYn,   /* 목록*/
            "DTL_INQ_BUTTON_USE_YN" : dtlUseYn,   /* 상세*/
            "MNG_BUTTON_USE_YN"     : mngUseYn,   /* 관리*/
            "REG_BUTTON_USE_YN"     : regUseYn,   /* 저장*/
            "MDFCN_BUTTON_USE_YN"   : mdfUseYn,   /* 수정*/
            "DEL_BUTTON_USE_YN"     : delUseYn    /* 삭제*/
            };     
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
//	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
			
        app.lookup("dmSearch").setValue("TRMN_SRNG_BGNG_YMD", DateUtil.addDate(vsToday, -19));
        app.lookup("dmSearch").setValue("TRMN_SRNG_END_YMD" , vsToday);
        app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD"  , untTaskwk);
        
        doList();
        
        util.Control.redraw(app, "grpSearch");	
			
		}
	});
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb2Search(e){
    var sipb2 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationAuthryView", "기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("CASE_PIC_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("CASE_PIC_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명            
        }

        util.Control.redraw(app, "grpSearch");
    });    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){
    var sipb2 = e.control;
    
    var dmSearch = app.lookup("dmSearch");
        dmSearch.setValue("CASE_PIC_INST_NO", ""); 
        dmSearch.setValue("CASE_PIC_INST_NM", "");

    util.Control.redraw(app, "grpSearch");    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    
    onBtnSearchSearch();
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    
    util.DataMap.reset(app, "dmSearch");
    
    app.lookup("dmSearch").setValue("TRMN_SRNG_BGNG_YMD", DateUtil.addDate(vsToday, -19));
    app.lookup("dmSearch").setValue("TRMN_SRNG_END_YMD" , vsToday);
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD"  , untTaskwk); 
    
    util.Control.redraw(app, "grpSearch");      
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
        var vnRowData     = grdList.getSelectedRow().getRowData();
        var detailUrl     = "app/itgcm/casemng/case/trmnAprvAftrModify";
        
        var detailTitle   = "종결 수정";
        
        util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
            if (typeof pcEmb.isFloated == "function") {
                pcEmb.ready(function() {
                    pcEmb.setAppProperties({
                        "type" : "READ",
                        "data": vnRowData,
                        "btnUseYn" : btnUseVal                      
                    });
                })
            } else {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData,
                    "btnUseYn" : btnUseVal                      
                });
            }
        });
//    if(boDtlUser){
//        var vnRowData     = grdList.getSelectedRow().getRowData();
//        var detailUrl     = "app/itgcm/casemng/case/trmnAprvAftrModify";
//        
//        var detailTitle   = "종결 수정";
//        
//        util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//            pcEmb.ready(function() {
//                pcEmb.setAppProperties({
//                    "type" : "READ",
//                    "data": vnRowData,
//                    "btnUseYn" : btnUseVal                      
//                });
//            })        
//        });
//    }else{
//        util.Msg.alert(app, "상세보기 권한이 없습니다.");
//        return; 
//    }     
    
}

/*
 * 사용자 정의 컨트롤에서 range-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDaterangePicker3RangeValueChange(e){
    var cmnDaterangePicker3 = e.control;
    
    var maxDate = DateUtil.addDate(vsToday, -19);
    var days = DateUtil.getDiffDay(e.userData["startDate"], vsToday);
    /*
     * 2023.08.03. 20일 제한 해제
    if(days > 20){
        if(untTaskwk != "U07" && untTaskwk != "U08" && untTaskwk != "U09" && untTaskwk != "U10"){
            util.Msg.alert(app, "종결최종승인일시 기준 20일내 수정이 가능합니다.\n시작 날짜를 확인 후 다시 선택바랍니다", null, function(){
                app.lookup("dmSearch").setValue("TRMN_SRNG_BGNG_YMD", maxDate);
                app.lookup("dmSearch").setValue("TRMN_SRNG_END_YMD" , vsToday);            
                app.lookup("cmnDaterangePicker3").redraw();    
                return;
            }, "시작일자");
        }        
    }
    */
}

/*
 * 사용자 정의 컨트롤에서 range-before-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 before-value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDaterangePicker3RangeBeforeValueChange(e){
    var cmnDaterangePicker3 = e.control;
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
    
}
