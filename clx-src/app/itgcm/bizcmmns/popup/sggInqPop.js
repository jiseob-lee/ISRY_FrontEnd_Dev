/************************************************
 * @파일명 : ssgInqPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 5. 24. 오후 4:32:44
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
            util.Control.redraw(app, "grpData");        
    });
}

function sggSelect(cptvSeCd){
    
    // 2022-09-22 YOO.CHI.HOON
    if (ValueUtil.isNull(cptvSeCd)) return false;     // 시도구분코드
    
    var vcLv1Cmb = app.lookup("cmb_CTPV_NM");        // 시도콤보박스
    var vcLv2Cmb = app.lookup("cmb_SGG_NM");         // 시군구콤보박스
    
    vcLv2Cmb.setFilter("value == '' || getValue('CTPV_SE_CD') =='" + cptvSeCd + "'");
    
    if (vcLv1Cmb.value == "36"){            //시종특별자치시
        util.Control.setEnable(app, false, "cmb_SGG_NM");
    }else{
        util.Control.setEnable(app, true , "cmb_SGG_NM");
    }
    // 시도구분코드 변경시 시군구 콤보 초기화
    vcLv2Cmb.putValue("");    
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 2022-09-22 YOO.CHI.HOON
    // 호출페이지 아래 주석 
//    var detailUrl   = "app/itgcm/bizcmmns/popup/sggInqPop";
//    var detailTitle = "활동대상지역 조회";
//    
//    var voInitValue     = {}
//    시스템공통 테이블 조회 (시스템관리SA -> SAA020(시군구코드))
//    util.Dialog.open(app, detailUrl, detailTitle, 940, 560, function(e) {
//        
//        var dialog      = e.control;
//        var voReturnVal = dialog.returnValue;
//        if(!ValueUtil.isNull(voReturnVal)){
//
//            voReturnVal["SGG_CD"] // 시군구코드 5자리
//            voReturnVal["CTPV_NM"] + " " + voReturnVal["SGG_NM"] // 시도명 + 시군구명
//            
//            util.Control.redraw(app, "grpData");
//        }
//    }, voInitValue);  
    
    // 파라메터 가져오기
    var voInitValue = app.getHostProperty("initValue");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        /* 공통코드 미지원 필터(삭제, 미지원)*/ 
        /* 2022-12-19 공통코드 필터 / 공통코드 삭제 or 미지원 저장 불가*/
        var vcCmbList = AppUtil.getComponentList(app, "grpSearch", "combobox");
        var vcRdoList = AppUtil.getComponentList(app, "grpSearch", "radiobutton");
        var filterExp = "label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0"; 
        
        for (var idx = 0; idx < vcCmbList.length; idx++){
            
            var vcCmbId    = vcCmbList[idx].id;
            var vcCmbCtrol = app.lookup(vcCmbId);
            
            var cmbFbl  = vcCmbCtrol.fieldLabel;
            var cmbText = vcCmbCtrol.text;
    
             /* 코드필터*/
            if(vcCmbId != "" && vcCmbId != null){
                 vcCmbCtrol.filterExp = filterExp;
            }   
        }          
        for (var idx = 0; idx < vcRdoList.length; idx++){
            
            var vcRdoId    = vcRdoList[idx].id;
            var vcRdoCtrol = app.lookup(vcRdoId);
            
            var rdoFbl  = vcRdoCtrol.fieldLabel;
            var rdoText = vcRdoCtrol.text;
    
             /* 코드필터*/
            if(vcRdoId != "" && vcRdoId != null){
                 vcRdoCtrol.filterExp = filterExp;
            }   
        }          
        
        if (voInitValue) {
            
        var voDsMap = app.lookup("dmSearch");
        
        voDsMap.setValue("SGG_CD"      , voInitValue["SGG_CD"]);        // 시군구코드
        voDsMap.setValue("CTPV_SE_CD"  , voInitValue["CTPV_SE_CD"]);    // 시도구분코드
        voDsMap.setValue("CTPV_NM"     , voInitValue["CTPV_NM"]);       // 시도명
        voDsMap.setValue("SGG_NM"      , voInitValue["SGG_NM"]);        // 시군구명
        voDsMap.setValue("ENG_CTPV_NM" , voInitValue["ENG_CTPV_NM"]);   // 영문시도명
        voDsMap.setValue("ENG_SGG_NM"  , voInitValue["ENG_SGG_NM"]);    // 영문시군구명                
            
        util.Control.redraw(app, "grpSearch");
        }
        // 화면 목록 호출
        util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    
    app.lookup("dmSearch").reset();
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_CTPV_NMSelectionChange(e){
    var cmb_CTPV_NM = e.control;
       
    sggSelect(cmb_CTPV_NM.value)
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_SGG_NMSelectionChange(e){
    var cmb_SGG_NM = e.control;
    
    var vcCtpvSeCd = app.lookup("dmSearch").getValue("CTPV_SE_CD");
    
//    if (ValueUtil.isNull(vcCtpvSeCd)){
//        
//        util.Msg.alert(app, "시도명을 선택바랍니다.", null, function(){
//            
//            util.Control.setFocus(app, "cmb_CTPV_NM");
//        }, "시도명");
//    }
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){
    var btnSelect = e.control;
    
    var pnRowIndex    = util.Grid.getIndex(app, "grdSggList");
    var selectRowData = util.Grid.getDataRow(app, "grdSggList", pnRowIndex).getRowData();
    
    app.close(selectRowData);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdSggListRowDblclick(e){
    var grdSggList = e.control;
    
    var pnRowIndex    = util.Grid.getIndex(app, "grdSggList");
    var selectRowData = util.Grid.getDataRow(app, "grdSggList", pnRowIndex).getRowData();
    
    app.close(selectRowData);    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick3(e){
    var btnClose = e.control;

    app.close();
}


