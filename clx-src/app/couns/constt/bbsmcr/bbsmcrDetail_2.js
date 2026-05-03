/************************************************
 * @파일명 : bbsmcrDetail_2.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 18. 오후 5:04:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-10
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
        
        // 선택한 기타전문기관 텍스트 셋팅
        setEtcSpcltyInstSelNm();
        
        var dscsnHr = util.DataSet.getValue(app, "dsList", 0, "DSCSN_HR");
            
        console.log("dscsnHr = "+dscsnHr);
        
        var hh = dscsnHr.substring(0,2);
        var mi = dscsnHr.substring(2,4);
        console.log("hh = "+hh);
        console.log("mi = "+mi);
        
        app.lookup("cmb3").value = hh;
        app.lookup("cmb4").value = mi;
        
        app.lookup("grpDtlData").redraw();
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    var hh = app.lookup("cmb3").value;
    var mi = app.lookup("cmb4").value;
    console.log("hh = "+hh);
    console.log("mi = "+mi);
    var dscsnHr = hh+mi;
    console.log("hh + mi = "+dscsnHr );
    
    util.DataSet.setValue(app, "dsList", 0, "DSCSN_HR", dscsnHr);
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            
            // 저장시 재조회를 위한 게시글 시퀀스값 저장            
            var vnAftfctNo = app.lookup("subSave").getMetadata("AFTFCT_MNG_ESNTAL_NO");

            if(ValueUtil.isNull(vnAftfctNo)){
                vnAftfctNo = util.DataSet.getValue(app, "dsList", 0, "AFTFCT_MNG_ESNTAL_NO");
            }
            util.DataMap.setValue(app, "dmDtlParam", "AFTFCT_MNG_ESNTAL_NO", vnAftfctNo);
            
            doList("save");
        }
    });
}

/**
 * 기타전문기관 선택 셋팅
 */
function setEtcSpcltyInstSelNm(){
    var vsDsEtcSpcltyInstList = app.lookup("dsEtcSpcltyInstList");
   
    var instSeNmTxt = "";
    var instSeNmCnt = 0;
    
    vsDsEtcSpcltyInstList.getRowDataRanged().forEach(function(spcltyInst, idx) {
        var instSe      = spcltyInst.INST_SE;
        var instNm      = spcltyInst.INST_NM;        
                
        if (app.lookup("dsList").getValue(0, instSe) == "Y") {
            instSeNmCnt++;            
            if (instSeNmTxt == null || instSeNmTxt == "") {
                // 기타전문기관기타인 경우 기타 전문 기관명 셋팅
                if (instSe == "ETC_SPCLTY_INST_ETC_YN") {
                    instSeNmTxt = app.lookup("dsList").getValue(0, "ETC_SPCLTY_INST_NM");
                }else{
                    instSeNmTxt = instNm;    
                }                
            }
        }               
    });
    
    // 1건 이상 선택 한 경우
    if (instSeNmCnt > 1) {
        instSeNmTxt = instSeNmTxt + "외 " + (instSeNmCnt-1)  + "건"
    }
        
    app.lookup("txa2").value = instSeNmTxt;
}
//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.Submit.send(app, "subOnLoad", function(){
    	
        var voInitValue = app.getHostProperty("initValue");
        var type = voInitValue["type"];
        var indexNo = voInitValue["indexNo"];
        var bbscttNo = voInitValue["bbscttNo"];
        var bbscttCd = voInitValue["bbscttCd"];
        var aftfctNo = voInitValue["aftfctNo"];
        
        
        console.log("type = "+type);
        console.log("indexNo = "+indexNo);
        console.log("bbscttNo = "+bbscttNo);
        console.log("bbscttCd = "+bbscttCd);
        console.log("aftfctNo = "+aftfctNo);
        
        app.lookup("grpDtlData").redraw();
        
        util.DataMap.setValue(app, "dmDtlParam", "INDEX_SN", indexNo);
        util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", bbscttNo);
        util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_TYPE_SE_CD", bbscttCd);
        util.DataMap.setValue(app, "dmDtlParam", "AFTFCT_MNG_ESNTAL_NO", aftfctNo);
        
        if(type == "READ"){
            
            doList();
            
        }else{
            
            var voDsList = app.lookup("dsList");
            voDsList.clear();
            voDsList.addRow();
            util.DataSet.setValue(app, "dsList", 0, "INDEX_SN", indexNo);
            util.DataSet.setValue(app, "dsList", 0, "BBSCTT_ESNTAL_NO", bbscttNo);
            util.DataSet.setValue(app, "dsList", 0, "BBSCTT_TYPE_SE_CD", bbscttCd);
            util.DataSet.setValue(app, "dsList", 0, "AFTFCT_MNG_TRGT_SE_CD", "01");
            
        }
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    doSave();
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}

/*
 * "기타전문기관
 * 보기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    var btn1 = e.control;
    
    var initValue={
        YC1388_YN                                             : app.lookup("dsList").getValue(0, "YC1388_YN")                                                                 
    ,   MHW129_YN                                             : app.lookup("dsList").getValue(0, "MHW129_YN")
    ,   SUNFLO_CNTER_YN                                       : app.lookup("dsList").getValue(0, "SUNFLO_CNTER_YN")
    ,   PRSTT_DMGE_CSLC_YN                                    : app.lookup("dsList").getValue(0, "PRSTT_DMGE_CSLC_YN")
    ,   SUCDE_PREVNT_CNTER_YN                                 : app.lookup("dsList").getValue(0, "SUCDE_PREVNT_CNTER_YN")
    ,   SCHL_VIOLNC_SOS_SUGR_YN                               : app.lookup("dsList").getValue(0, "SCHL_VIOLNC_SOS_SUGR_YN")
    ,   CHIL_PRTCTN_SPCLTY_INST_YN                            : app.lookup("dsList").getValue(0, "CHIL_PRTCTN_SPCLTY_INST_YN")
    ,   HEALTH_HOUSEK_SPRT_CNTER_YN                           : app.lookup("dsList").getValue(0, "HEALTH_HOUSEK_SPRT_CNTER_YN")
    ,   OFCDC_YN                                              : app.lookup("dsList").getValue(0, "OFCDC_YN")
    ,   ALTRV_SCHL_YN                                         : app.lookup("dsList").getValue(0, "ALTRV_SCHL_YN")
    ,   YNGBGS_LABOR_PRTCTN_CNTER_YN                          : app.lookup("dsList").getValue(0, "YNGBGS_LABOR_PRTCTN_CNTER_YN")
    ,   ADDC_MNG_UNITY_SPRT_CNTER_YN                          : app.lookup("dsList").getValue(0, "ADDC_MNG_UNITY_SPRT_CNTER_YN")
    ,   YNGBGS_SECU_CNTER_YN                                  : app.lookup("dsList").getValue(0, "YNGBGS_SECU_CNTER_YN")
    ,   SAFETY_DREAMA_CHIL_FEMALE_DSPSN_POLC_SPRT_CNTER_YN    : app.lookup("dsList").getValue(0, "SAFETY_DREAMA_CHIL_FEMALE_DSPSN_POLC_SPRT_CNTER_YN")
    ,   WH1366_YN                                             : app.lookup("dsList").getValue(0, "WH1366_YN")
    ,   SXVLC_CSLC_YN                                         : app.lookup("dsList").getValue(0, "SXVLC_CSLC_YN")
    ,   UNMRMT_FANSO_FTHOLD_INST_YN                           : app.lookup("dsList").getValue(0, "UNMRMT_FANSO_FTHOLD_INST_YN")
    ,   MIND_HEALTH_WLFAR_CNTER_YN                            : app.lookup("dsList").getValue(0, "MIND_HEALTH_WLFAR_CNTER_YN")
    ,   POLICE_CYBER_SEAD_YN                                  : app.lookup("dsList").getValue(0, "POLICE_CYBER_SEAD_YN")
    ,   HMVLN_CSLC_YN                                         : app.lookup("dsList").getValue(0, "HMVLN_CSLC_YN")
    ,   KOLEAI_YN                                             : app.lookup("dsList").getValue(0, "KOLEAI_YN")
    ,   YNGBGS_SPRT_CNTER_DREAM_YN                            : app.lookup("dsList").getValue(0, "YNGBGS_SPRT_CNTER_DREAM_YN")
    ,   EMPLYA_CNTER_YN                                       : app.lookup("dsList").getValue(0, "EMPLYA_CNTER_YN")
    ,   YNGBGS_LABOR_INTRRT_CNTER_YN                          : app.lookup("dsList").getValue(0, "YNGBGS_LABOR_INTRRT_CNTER_YN")
    ,   SMRE_CNTER_YN                                         : app.lookup("dsList").getValue(0, "SMRE_CNTER_YN")
//    ,   ONST_SPRT_CNTER_YN                                    : app.lookup("dsList").getValue(0, "ONST_SPRT_CNTER_YN")
    ,   LILI_YN                                               : app.lookup("dsList").getValue(0, "LILI_YN")
    ,   ETC_SPCLTY_INST_ETC_YN                                : app.lookup("dsList").getValue(0, "ETC_SPCLTY_INST_ETC_YN")
    ,   ETC_SPCLTY_INST_NM                                    : app.lookup("dsList").getValue(0, "ETC_SPCLTY_INST_NM")
    }
    // alert("pre.YC1388_YN : "+app.lookup("dsList").getValue(0, "YC1388_YN"));
    util.Dialog.open(app, "app/couns/constt/bbsmcrDetailPopup", "기타전문기관" , 900, 556, function(/*cpr.events.CUIEvent*/ e){
        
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
            var dsList = returnValue ;
//            console.log("return.YC1388_YN : ", dsList.selectedRowData );    
            app.lookup("dsList").setValue(0, "YC1388_YN", dsList.YC1388_YN);
            app.lookup("dsList").setValue(0, "MHW129_YN", dsList.MHW129_YN);
            app.lookup("dsList").setValue(0, "SUNFLO_CNTER_YN", dsList.SUNFLO_CNTER_YN);
            app.lookup("dsList").setValue(0, "PRSTT_DMGE_CSLC_YN", dsList.PRSTT_DMGE_CSLC_YN);
            app.lookup("dsList").setValue(0, "SUCDE_PREVNT_CNTER_YN", dsList.SUCDE_PREVNT_CNTER_YN);
            app.lookup("dsList").setValue(0, "SCHL_VIOLNC_SOS_SUGR_YN", dsList.SCHL_VIOLNC_SOS_SUGR_YN);
            app.lookup("dsList").setValue(0, "CHIL_PRTCTN_SPCLTY_INST_YN", dsList.CHIL_PRTCTN_SPCLTY_INST_YN);
            app.lookup("dsList").setValue(0, "HEALTH_HOUSEK_SPRT_CNTER_YN", dsList.HEALTH_HOUSEK_SPRT_CNTER_YN);
            app.lookup("dsList").setValue(0, "OFCDC_YN", dsList.OFCDC_YN);
            app.lookup("dsList").setValue(0, "ALTRV_SCHL_YN", dsList.ALTRV_SCHL_YN);
            app.lookup("dsList").setValue(0, "YNGBGS_LABOR_PRTCTN_CNTER_YN", dsList.YNGBGS_LABOR_PRTCTN_CNTER_YN);
            app.lookup("dsList").setValue(0, "ADDC_MNG_UNITY_SPRT_CNTER_YN", dsList.ADDC_MNG_UNITY_SPRT_CNTER_YN);
            app.lookup("dsList").setValue(0, "YNGBGS_SECU_CNTER_YN", dsList.YNGBGS_SECU_CNTER_YN);
            app.lookup("dsList").setValue(0, "SAFETY_DREAMA_CHIL_FEMALE_DSPSN_POLC_SPRT_CNTER_YN", dsList.SAFETY_DREAMA_CHIL_FEMALE_DSPSN_POLC_SPRT_CNTER_YN);
            app.lookup("dsList").setValue(0, "WH1366_YN", dsList.WH1366_YN);
            app.lookup("dsList").setValue(0, "SXVLC_CSLC_YN", dsList.SXVLC_CSLC_YN);
            app.lookup("dsList").setValue(0, "UNMRMT_FANSO_FTHOLD_INST_YN", dsList.UNMRMT_FANSO_FTHOLD_INST_YN);
            app.lookup("dsList").setValue(0, "MIND_HEALTH_WLFAR_CNTER_YN", dsList.MIND_HEALTH_WLFAR_CNTER_YN);
            app.lookup("dsList").setValue(0, "POLICE_CYBER_SEAD_YN", dsList.POLICE_CYBER_SEAD_YN);
            app.lookup("dsList").setValue(0, "HMVLN_CSLC_YN", dsList.HMVLN_CSLC_YN);
            app.lookup("dsList").setValue(0, "KOLEAI_YN", dsList.KOLEAI_YN);
            app.lookup("dsList").setValue(0, "YNGBGS_SPRT_CNTER_DREAM_YN", dsList.YNGBGS_SPRT_CNTER_DREAM_YN);
            app.lookup("dsList").setValue(0, "EMPLYA_CNTER_YN", dsList.EMPLYA_CNTER_YN);
            app.lookup("dsList").setValue(0, "YNGBGS_LABOR_INTRRT_CNTER_YN", dsList.YNGBGS_LABOR_INTRRT_CNTER_YN);
            app.lookup("dsList").setValue(0, "SMRE_CNTER_YN", dsList.SMRE_CNTER_YN);
//            app.lookup("dsList").setValue(0, "ONST_SPRT_CNTER_YN", dsList.ONST_SPRT_CNTER_YN);
            app.lookup("dsList").setValue(0, "LILI_YN", dsList.LILI_YN);
            app.lookup("dsList").setValue(0, "ETC_SPCLTY_INST_ETC_YN", dsList.ETC_SPCLTY_INST_ETC_YN);
            app.lookup("dsList").setValue(0, "ETC_SPCLTY_INST_NM", dsList.ETC_SPCLTY_INST_NM);

            app.lookup("grpDtlData").redraw();
            //app.lookup("grpUpdData").redraw();
  // alert("YC1388_YN 111 : "+app.lookup("dsList").getValue(0, "YC1388_YN"));
  // alert("MHW129_YN 222 : "+app.lookup("dsList").getValue(0, "MHW129_YN"));
            
            // 선택한 기타전문기관 텍스트 셋팅
            setEtcSpcltyInstSelNm();
        }
    }, initValue);
    
}

/*
 * 응답,미응답 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb9SelectionChange(e){
    var rdb9 = e.control;
    var rspnsYn = util.DataSet.getValue(app, "dsList", 0, "RSPNS_YN");
    if (rspnsYn == "Y") {
        app.lookup("cmb1").enabled = false;
    }else{
        app.lookup("cmb1").enabled = true;
    }
    
}
