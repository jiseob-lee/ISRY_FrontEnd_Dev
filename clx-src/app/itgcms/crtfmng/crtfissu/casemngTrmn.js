/************************************************
 * @파일명 : casemngTrmn.js
 * @프로그램명 :  
 * @작성자 : Ha.Jae.Yong
 * @작성일자: 2022. 8. 25. 오후 1:14:44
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
function doCreateList(psStatus){
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(){
            
        app.lookup("dsList").setValue(0, "TRPR_INFO_NO", app.lookup("dsDetailInfo").getValue(0, "TRPR_INFO_NO"));
        
        util.Control.redraw(app, "grpData");
        
        
        if(psStatus == "save"){
            //갱신된 데이터가 조회되었습니다.
            util.Msg.notify(app, "INF-M005");
        }else{
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
        }
    });
}


/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
//            doList("save");
        }
    });
}

function setVisible(psType){
    if(psType == "INSERT") {
        
        util.Control.setVisible(app, false, "btnDtlSave");
        util.Control.setReadOnly(app, true, "grpData");
    }
	
}

// 리스트목록 및 저장시 상세화면 호출
function selectDtlList(psStatus) {
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmRenu");
    
    var voInitValue = app.getHostProperty("initValue");
    voDmDtlParam.clear();
    voDmDtlParam.setValue("CRTF_ISSU_MNG_NO", voInitValue["CRTF_ISSU_MNG_NO"]);
    voDmDtlParam.setValue("CRTF_SE_CD", voInitValue["CRTF_SE_CD"]);

//    app.lookup("grpData").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
    
    app.lookup("grp5").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
    app.lookup("grp3").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));    
//    app.lookup("grp2").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));

    //상세 조회 서브미션
    doRedraw();        

}

//상세조회 서브미션
function doRedraw(psStatus){
    util.Submit.send(app, "subRedraw", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsDetail = app.lookup("dsDetailInfo");
            util.Control.setVisible(app, false, "btnDtlSave");
            util.Control.setVisible(app, true, "btnList");
            util.Control.setReadOnly(app, true, "grpData");
//            app.lookup("grp2").deleteColumn(0);
            
            app.lookup("dmRenu").setValue("NM_DECPT", app.lookup("dsList").getValue(0, "NM_DECPT"));
            
            util.Control.redraw(app, "grpData");
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
        }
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

    app.lookup("dsDetailInfo").addRowData(0);
    
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess) {
            
            app.lookup("dsDetailInfo").setValue(0, "CRTF_ISSU_MNG_NO", app.lookup("dmRenu").getValue("CRTF_ISSU_MNG_NO"));
            app.lookup("dmRenu").setValue("CRTF_SE_CD", "18");
            
            util.Control.redraw(app, "grpData");
            
        }
    });
    
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb6Click( /* cpr.events.CMouseEvent */ e) {
    
    /** 
     * @type cpr.controls.SearchInput
     */
    
    var sipb6 = e.control;
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprInfoInqPop", "사례대상자 정보 조회", 1280, 600, function(e) {
        
        var dialog = e.control;
        /**
         * @type cpr.data.RowConfigInfo
         */
        var voReturnVal = dialog.returnValue;
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsDetailInfo = app.lookup("dsDetailInfo");
            //리턴값 설정
            dsDetailInfo.setValue(0, "TRPR_NM_ENCPT", voReturnVal["TRPR_NM"]); //대상자명            
            dsDetailInfo.setValue(0, "CASE_MNG_NO", voReturnVal["CASE_MNG_NO"]); //사례관리번호
            dsDetailInfo.setValue(0, "CASE_MNG_ODRNO", voReturnVal["CASE_MNG_ODRNO"]); //사례관리차수
            dsDetailInfo.setValue(0, "TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]); //대상자번호
            dsDetailInfo.setValue(0, "INDV_IDNTFC_NO", voReturnVal["INDV_IDNTFC_NO"]); //개인식별번호
            dsDetailInfo.setValue(0, "TRPR_NM_ENCPT", voReturnVal["TRPR_NM"]); //성명
            dsDetailInfo.setValue(0, "TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]); //생년월일
            dsDetailInfo.setValue(0, "PST_ADDR", voReturnVal["PST_ADDR"]); //우편주소
//            dsDetailInfo.setValue(0, "DADDR", voReturnVal["DADDR"]); //상세주소
            dsDetailInfo.setValue(0, "ADDR", voReturnVal["ADDR"]); //전체주소            
            dsDetailInfo.setValue(0, "RCPT_INST_NO", voReturnVal["RCPT_INST_NO"]); //접수기관번호
        
            util.Control.redraw(app, "grpData");
        }
        
        if (dsDetailInfo.getValue(0, "TRPR_INFO_NO") != null) {
            doCreateList();
        }
    }, {
        CHK_CD: "6"
        , TRPR_NM: app.lookup("sipb6").value
        , CRTF_CODE: "Y"
    });
    
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e){
    var btnDtlClose = e.control;
    app.close();
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e){
    var btnDtlSave = e.control;
//    var checkedRow = app.lookup("grd1").getCheckRowIndices();
    var dsList = app.lookup("dsList");
    dsList.setValue(0, "CRTF_ISSU_MNG_NO", app.lookup("dmRenu").getValue("CRTF_ISSU_MNG_NO"));
    dsList.setValue(0, "TRPR_REAL_RESDNC_ADDR", app.lookup("dsDetailInfo").getValue(0, "ADDR"));
    
    //증명서코드
    dsList.setValue(0, "CRTF_SE_CD", app.lookup("dmRenu").getValue("CRTF_SE_CD"));
    app.lookup("dsList").setValue(0, "TRPR_INFO_NO", app.lookup("dsDetailInfo").getValue(0, "TRPR_INFO_NO"));   
//    dsList.setValue(0, "TRPR_INFO_NO", "CI202208310000003336");
    
    if (dsList.getValue(0, "TRPR_INFO_NO") == null) {
        
        util.Msg.alert(app, "WRN-M001", "대상자 선택", function() {}, "경고");
        
//    } else if (checkedRow.length == 0) {
        
//        util.Msg.alert(app, "WRN-M001", "입소내역 선택", function() {}, "경고");
        
    } else if (dsList.getValue(0, "USE_FSBTY_NM") == null || dsList.getValue(0, "USE_FSBTY_NM") == "") {
        
        util.Msg.alert(app, "WRN-M001", "사용용도", function() {}, "경고");
        
    } else if (dsList.getValue(0, "RCPDSK_NM") == null || dsList.getValue(0, "RCPDSK_NM") == "") {
        
        util.Msg.alert(app, "WRN-M001", "제출처", function() {}, "경고");
        
    } else {
        
        //저장서브미션
        util.Msg.confirm(app, "CRM-M001", "", function() {
            doSave();
            setVisible("INSERT");
            util.Msg.notify(app, "INF-M000", "저장되었습니다.");
        });
        
    }  
   
}

/*
 * "출력" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var btnList = e.control;

    var voInitValue = app.lookup("dmRenu").getDatas();  
    util.Dialog.openModaless(app, "app/itgcms/crtfmng/crtfissu/clipReportPop" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
              
    }, voInitValue
     ,{headerVisible : false, headerClose : false, headerMovable : false});    
    
}

/*
 * "출력" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick2(e){
    var btnList = e.control;
    app.lookup("dmRenu").setValue('OFFCS_INST_NO', app.lookup('dsList').getValue(0, "INST_NO"));

    var voInitValue = app.lookup("dmRenu").getDatas();  
    util.Dialog.openModaless(app, "app/itgcms/crtfmng/crtfissu/clipReportPop" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
              
    }, voInitValue
     ,{headerVisible : false, headerClose : false, headerMovable : false});
    
}
