/************************************************
 * @파일명     : trprInqList.js
 * @프로그램명 : 대상자 목록조회 
 * @작성자     : Kwon.Min.Seo
 * @작성일자   : 2022. 5. 18. 오전 10:33:02
 * @수정로그 
 * [일자, 수정자] 내용
 * [2022.05.18 : Kwon.Min.Seo] 최초작성 
 * [2022.10.26 : Yoo.Chi.Hoon] 10/26 감리 검토요청으로 목록 컬럼명과 검색조건 컬럼명 불일치 항목 visible 처리(태그그분)
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util          = createCommonUtil();
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)            
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

var vsTrprInfoNo  = "";     // 대상자정보번호(TR)

// 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNm        = util.Auth.getUserInfo(app, "INST_NM");                  // 기관명
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호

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
    
    app.lookup('dmSearch').setValue('TRPR_TELNO', app.lookup('dmSearch').getValue("TRPR_TELNO").split('-').join(''));
    app.lookup('dmSearch').setValue('MBL_TELNO', app.lookup('dmSearch').getValue("MBL_TELNO").split('-').join(''));    

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
			    
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
			    
                var vcGrdList = app.lookup("grdList");
                var vsRowCnt  = vcGrdList.getRowCount();
                
                if(vsRowCnt == 0){

                    util.Msg.notify(app, "INF-M000", "조회 할 자료가 없습니다.");
                } else {
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
			}
		}
//	   console.log(app.lookup("dsList").getRowDataRanged());
       app.lookup("ipb_TRPR_NM1").focus(); 		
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

/**
 * @param {String} str
 * 2023-07-06 발굴대상자목록 대상자번호검색조건 추가로 인하여 추
 */
function convertToUppercase(str){
    
    if(ValueUtil.isNull(str)) return;
    
    return str.toUpperCase();
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다. 
 * paSaveBtnId   : 저장 버튼 ID
 * paUpdateBtnId : 수정 버튼 ID
 * paDeleteBtnId : 삭제 버튼 ID
 * paInsertBtnId : 등록(신규) 버튼 ID
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    /* 버튼권한 추가 app, 등록, 수정, 삭제, 저장, 기타*/
    setUserBtnAuth(app, "btnInsert", null, null, null, null);      
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    //년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue( "UNT_TASKWK_SE_CD", untTaskwk);
    /* 당월 01일로 셋팅*/
    voDsMap.setValue( "REG_BGNG_YMD",   DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue( "REG_END_YMD",    DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    if(untTaskwk == "U03"){
        app.lookup("grp1").visible = true;
    } else {
        app.lookup("grp1").visible = false;
    }
    
    util.Control.redraw(app, "grpSearch");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {
            doList();
            //app.lookup("cmb3").selectItem(0);
            // 조회 버튼 클릭                       
            //util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
   });

}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    
    app.lookup("dmSearch").reset();
    app.lookup("dmSearch").setValue( "REG_BGNG_YMD",   DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    app.lookup("dmSearch").setValue("REG_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD", untTaskwk);
    util.Control.redraw(app, "grpSearch");
}

/*
 * "조회" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick(/* cpr.events.CUIEvent */ e){
//console.log("trprInqList.onBtnSearchClick.e=[" + e + "]");
    
    var btnSearch = e.control;
    
    if(! ValueUtil.isNull(app.lookup("ipb3").value)){
        app.lookup("dmSearch").setValue("TRPR_INFO_NO", convertToUppercase(app.lookup("ipb3").value));
    }
    

    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", 1);    
    
    var voDmSearchParam = app.lookup("dmSearch");
    var vbSearchKeyWord = false;
    
    voDmSearchParam.getColumnNames().forEach(function(colNm){
        if(colNm != "strSearchKey"){
            var vsVal = voDmSearchParam.getValue(colNm);
            if(!ValueUtil.isNull(vsVal)){
                vbSearchKeyWord = true;
                return false;
            }
        }               
    });
    
    if(vbSearchKeyWord){
        app.lookup("subList").addRequestData(voDmSearchParam);
        vbSearchKeyWord = false;
    }
    doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick( /* cpr.events.CGridMouseEvent */ e) {
    
    var grdList       = e.control;
    if(boDtlUser){
        var vnRowData     = grdList.getSelectedRow().getRowData();
        var detailUrl     = "app/itgcm/casemng/uneart/trprInqInsert";
        var detailTitle   = "발굴대상자정보";
        
        // 재조회를 위한 대상자정보번호(TR)를 반환
        vsTrprInfoNo      = grdList.getCellValue(grdList.getSelectedRowIndex(), "TRPR_INFO_NO")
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
    }else{
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return; 
    }
}

/*
 * "대상자등록" 버튼(btnInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsertClick(/* cpr.events.CMouseEvent */ e){
    
    var btnInsert     = e.control;
    var detailUrl     = "app/itgcm/casemng/uneart/trprInqInsert";
    var detailTitle   = "발굴대상자등록";
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE",
                    "btnUseYn" : btnUseVal   
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE",
                "btnUseYn" : btnUseVal   
            });
        }
    });
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_RCPT_RQST_COURS_SE_NMClick(e){
    var sipb_RCPT_RQST_COURS_SE_NM = e.control;
    
    var detailUrl   = "app/itgcm/bizcmmns/popup/rqstCoursPop";
    var detailTitle = "의뢰경로 조회";
    
    var voInitValue     = {};
    
    util.Dialog.open(app, detailUrl, detailTitle, 1400, 760, function(e) {
        
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;
        
//        console.log(voReturnVal);
        if(!ValueUtil.isNull(voReturnVal)){
            
            voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"];
            voReturnVal["RCPT_RQST_COURS_LCLAS_SE_NM"];
            
            voReturnVal["RCPT_RQST_COURS_MLSFC_SE_CD"];
            voReturnVal["RCPT_RQST_COURS_MLSFC_SE_NM"];
            
            voReturnVal["RCPT_RQST_COURS_SCLAS_SE_CD"];
            voReturnVal["RCPT_RQST_COURS_SCLAS_SE_NM"];
            
            app.lookup("dmSearch").setValue("RCPT_RQST_COURS_SE_CD",  voReturnVal["RCPT_RQST_COURS_SE_CD"]);
            app.lookup("dmSearch").setValue("RCPT_RQST_COURS_SE_NM",  voReturnVal["RCPT_RQST_COURS_SE_NM"]);
            
            if(voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"] == "99"){
                app.lookup("dmSearch").setValue("RCPT_RQST_COURS_SE_CD",  null);
                app.lookup("dmSearch").setValue("RCPT_RQST_COURS_SE_NM",  voReturnVal["RCPT_RQST_COURS_LCLAS_SE_NM"]);                
            }
        }  
            app.lookup("grpSearch").redraw();            
            
    }, voInitValue);     
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_RCPT_RQST_COURS_SE_NMClear(e){
    var sipb_RCPT_RQST_COURS_SE_NM = e.control;
    
    app.lookup("dmSearch").setValue("RCPT_RQST_COURS_SE_CD", null);
    app.lookup("dmSearch").setValue("RCPT_RQST_COURS_SE_NM", null);
    
    app.lookup("grpSearch").redraw();
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){

    var sipb2 = e.control;

    var dmSearch = app.lookup("dmSearch");
        dmSearch.setValue("RCPT_INST_NO", ""); 
        dmSearch.setValue("RCPT_INST_NM", "");

    util.Control.redraw(app, "grpSearch");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){

    var sipb2 = e.control;

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationAuthryView", "권한별기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("RCPT_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("RCPT_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명
        }

        util.Control.redraw(app, "grpSearch");
    });
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(e){
    var cbx1 = e.control;
    if(cbx1.value){
        app.lookup("dmSearch").setValue("ORGNL_REQSTD_MNG_NO", "Y");
    } else {
        app.lookup("dmSearch").setValue("ORGNL_REQSTD_MNG_NO", "");
    }
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb3Blur(e){
    var ipb3 = e.control;
    
    if (ValueUtil.isNull(ipb3.value)) return;
    
    if(ipb3.value.length < 15){
        
        util.Msg.alert(app, "대상자번호는 15자리 입니다.\n대상자번호를 정확하게 입력해주세요.", null, function(){
            
        }, "대상자번호");
    }
}

