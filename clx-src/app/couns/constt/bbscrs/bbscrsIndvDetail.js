/************************************************
 * @파일명 : bbscrsIndvDetail.js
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
            
            // 2022.11.11 이태호 추가
            if(app.lookup("dsList").getRowCount() == 0){                
                app.lookup("dsList").addRow();
                
                /*
                 * '사후관리작성' 버튼 visible = false 처리
                 * 2023.08.04 추가 - Jeong.Won.Je
                 */
                util.Control.setVisible(app, false, "btnAdd3");
                
                //연계상담 게시판(개인)에서 전송한 데이터 받기
                var voInitValue = app.getHostProperty("initValue");                                
                
                // 2022.12.01 신현진 YA110, 120 위기상담게시판 테이블 저장에 필요한 필수값 셋팅
                if(voInitValue){
                    var bbscttNo    = voInitValue["bbscttNo"];  // 게시글번호
                    var bbscttCd    = voInitValue["bbscttCd"];  // 게시글코드
                    var clienaId    = voInitValue["clienaId"];  // 내담자아이디
                    var clienaNm    = voInitValue["clienaNm"];  // 내담자명
                    var consttId    = util.Auth.getUserInfo(app, "USER_ID");  // 상담원아이디
                    var consttNm    = util.Auth.getUserInfo(app, "USER_NM");  // 상담원명

                    // 저장에 필요한 필수값 셋팅                                        
                    util.DataSet.setValue(app, "dsList", 0, "BBSCTT_ESNTAL_NO", bbscttNo);              // 게시글고유번호
                    util.DataSet.setValue(app, "dsList", 0, "BBSCTT_TYPE_SE_CD", bbscttCd);             // 게시글유형코드                                        
                    util.DataSet.setValue(app, "dsList", 0, "CONSTT_ID", consttId);                     // 상담원아이디
                    util.DataSet.setValue(app, "dsList", 0, "CONSTT_NM", consttNm);                     // 상담원명
                    util.DataSet.setValue(app, "dsList", 0, "CONSTT", consttNm + "(" + consttId + ")"); // 상담원(아이디)
                    
                    if (clienaId !== null && clienaId != "") {
                        util.DataSet.setValue(app, "dsList", 0, "CLIENA_ID", clienaId);                 // 내담자아이디
                        util.DataSet.setValue(app, "dsList", 0, "CLIENA_NM_ENCPT", clienaNm);               // 내담자명
                        util.DataSet.setValue(app, "dsList", 0, "CLIENA", clienaNm + "(" + clienaId + ")"); // 내담자(아이디)    
                    }
                    
                    // 채팅내역 상세에서 팝업 호출 한경우 채팅방번호 추가셋팅
                    if (bbscttCd == "24") {
                        util.DataSet.setValue(app, "dsList", 0, "CHRO_NO", bbscttNo);                       // 채팅방 번호
                        util.DataSet.setValue(app, "dsList", 0, "CHTT_TYPE_SE_CD", voInitValue["chttTypeSeCd"]);    // 채팅방 유형구분코드                        
                    }
                    
                }
                
                // 신규 등록 인 경우 내담자 정보를 조회한다.
                util.Submit.send(app, "subClienaInfoList", function(pbClienaSuccess){
                    if(pbClienaSuccess) {
                        var vsClienaInfo = app.lookup("dsClienaInfoList");
                        
                        var clienaId        = vsClienaInfo.getValue(0, "CLIENA_ID");            // 내담자아이디
                        var clienaNmEncpt   = vsClienaInfo.getValue(0, "CLIENA_NM_ENCPT");      // 내담자명
                        var mblTelnoEncpt   = vsClienaInfo.getValue(0, "MBL_TELNO_ENCPT");      // 휴대번호
                        var trprEmlAddrEncpt= vsClienaInfo.getValue(0, "TRPR_EML_ADDR_ENCPT");  // 이메일
                        var sxdcSeCd        = vsClienaInfo.getValue(0, "SXDC_SE_CD");           // 성별
                        var nowAge          = vsClienaInfo.getValue(0, "NOW_AGE");              // 연령
                        var nowAge          = vsClienaInfo.getValue(0, "NOW_AGE");              // 연령
                        var dscsnYmd        = vsClienaInfo.getValue(0, "DSCSN_YMD");            // 상담일자
                        var dscsnHr         = vsClienaInfo.getValue(0, "DSCSN_HR");             // 상담시간                        
                        
                        // 내담자 정보 화면에 set                        
                        util.DataSet.setValue(app, "dsList", 0, "CLIENA_ID",            clienaId);          // 내담자아이디                        
                        util.DataSet.setValue(app, "dsList", 0, "CLIENA_NM_ENCPT",      clienaNmEncpt);     // 내담자명
                        util.DataSet.setValue(app, "dsList", 0, "MBL_TELNO_ENCPT",      mblTelnoEncpt);     // 휴대번호
                        util.DataSet.setValue(app, "dsList", 0, "TRPR_EML_ADDR_ENCPT",  trprEmlAddrEncpt);  // 이메일
                        util.DataSet.setValue(app, "dsList", 0, "SXDC_SE_CD",           sxdcSeCd);          // 성별
                        util.DataSet.setValue(app, "dsList", 0, "NOW_AGE",              nowAge);            // 연령
                        util.DataSet.setValue(app, "dsList", 0, "DSCSN_YMD",            dscsnYmd);          // 상담일자
                        util.DataSet.setValue(app, "dsList", 0, "DSCSN_HR",             dscsnHr);           // 상담시간
                        
                        console.log("dsClienaInfoList Jsondata : ", app.lookup("dsClienaInfoList").getRowDataRanged());
                        console.log("dsList Jsondata : ", app.lookup("dsList").getRowDataRanged());
                        
                        var dscsnHr = util.DataSet.getValue(app, "dsList", 0, "DSCSN_HR");
            
                        if(dscsnHr != null ){
                            var hh = dscsnHr.substring(0,2);
                            var mi = dscsnHr.substring(2,4);
                            console.log("hh = "+hh);
                            console.log("mi = "+mi);
                            
                            app.lookup("cmb3").value = hh;
                            app.lookup("cmb4").value = mi;
                            
                            app.lookup("grp2").redraw();
                            
                        }
                        
                        app.lookup("grp2").redraw();
                    }
                });
                                
            }else{
                
                /*
                 * '사후관리작성' 버튼 visible = true 처리
                 * 2023.08.04 추가 - Jeong.Won.Je
                 */
                util.Control.setVisible(app, true, "btnAdd3"); 
                
                util.Control.setVisible(app, true, "btnDelete");    // 삭제버튼 보이게 처리
                
                var dscsnHr = util.DataSet.getValue(app, "dsList", 0, "DSCSN_HR");
            
                //console.log("dscsnHr = ", dscsnHr);
                if(dscsnHr != null ){
                    var hh = dscsnHr.substring(0,2);
                    var mi = dscsnHr.substring(2,4);
                    console.log("hh = "+hh);
                    console.log("mi = "+mi);
                    
                    app.lookup("cmb3").value = hh;
                    app.lookup("cmb4").value = mi;
                    
                    app.lookup("grp2").redraw();
                    
                }
            }
            
            // 선택한 기타전문기관 텍스트 셋팅
            setEtcSpcltyInstSelNm();
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(psStatus){
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    var hh = app.lookup("cmb3").value;
    var mi = app.lookup("cmb4").value;
    console.log("hh = "+hh);
    console.log("mi = "+mi);
    var dscsnHr = hh+mi;
    console.log("hh + mi = "+dscsnHr );
    
    util.DataSet.setValue(app, "dsList", 0, "DSCSN_HR", dscsnHr);
    
//    // 2022.11.11 이태호 추가
//    if(app.lookup("dsList").getRowCount() == 0){
//        console.log("dsList :::::::::::::::: " + app.lookup("dsList").getRowCount());
//        app.lookup("dsList").addRow();                
//    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            if(psStatus == "DELETE"){
                app.close();
            }
            
            doList("save");
            
        }
    });
}

/**
 * 해당 Item ID로 탭 아이템을 선택합니다.
 * @param {Number} pnTabItemId 
 */
function selectTabItem(pnTabItemId){
    
    var vcTabCont = app.lookup("tabContents");
    var voUpdItem = vcTabCont.getTabItemByID(pnTabItemId);
    
    if(ValueUtil.isNull(voUpdItem)) return;
    
    // 선택된 탭에 따라 플로팅 시킬 버튼 그룹을 변경한다.
    if(pnTabItemId == 1){
        // 상세정보 버튼 그룹       
        app.lookup("appheader").floatBoxIds = "grpDtlFltBtns";
    } else {
        // 수정 버튼 그룹       
        app.lookup("appheader").floatBoxIds = "grpUpdFltBtns";
    }
    
    vcTabCont.setSelectedTabItem(voUpdItem);    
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
    util.Submit.send(app,"subOnLoad", function(){
    
        util.Control.setVisible(app, false, "btnDelete");   // 삭제버튼 숨김
        //연계상담 게시판(개인)에서 전송한 데이터 받기
        var voInitValue = app.getHostProperty("initValue");
        
        if(voInitValue){
            
            var bbscttNo = voInitValue["bbscttNo"]; //게시글번호
            var bbscttCd = voInitValue["bbscttCd"]; //게시글코드
            var chroNo = voInitValue["chroNo"];     //채팅방번호
            
            util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", bbscttNo);
            util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_TYPE_SE_CD", bbscttCd);
            util.DataMap.setValue(app, "dmDtlParam", "CHRO_NO", chroNo);
            
            doList();
            
        }
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    var dsList = app.lookup("dsList").getRow(0);
    app.lookup("dsList").updateRow(0, dsList);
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
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    //게시글 삭제
    util.Msg.confirm(app, "CRM-M002", null, function(){
        util.DataSet.deleteRow(app, "dsList", 0);
        doSave("DELETE");
    });
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.CheckBox
     */
    var cbx1 = e.control;
    
    if(app.lookup("cbx1").value == "Y"){
        if(app.lookup("rdb1").value == null){
            app.lookup("rdb1").putValue("1");    
        }
        
    } else {
        app.lookup("rdb1").putValue();
    }
    app.lookup("rdb1").redraw();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx2ValueChange(e){
    var cbx2 = e.control;
    
    if(app.lookup("cbx2").value == "Y"){
        if(app.lookup("rdb3").value == null){
            app.lookup("rdb3").putValue("1");    
        }
        
    } else {
        app.lookup("rdb3").putValue();
    }
    app.lookup("rdb3").redraw();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx3ValueChange(e){
    var cbx3 = e.control;
    
    if(app.lookup("cbx3").value == "Y"){
        if(app.lookup("rdb4").value == null){
            app.lookup("rdb4").putValue("1");    
        }
        
    } else {
        app.lookup("rdb4").putValue();
    }
    app.lookup("rdb4").redraw();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx4ValueChange(e){
    var cbx4 = e.control;
    
    if(app.lookup("cbx4").value == "Y"){
        if(app.lookup("rdb5").value == null){
            app.lookup("rdb5").putValue("1");    
        }
        
    } else {
        app.lookup("rdb5").putValue();
    }
    app.lookup("rdb5").redraw();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx5ValueChange(e){
    var cbx5 = e.control;
    
    if(app.lookup("cbx5").value == "Y"){
        if(app.lookup("rdb6").value == null){
            app.lookup("rdb6").putValue("1");    
        }
        
    } else {
        app.lookup("rdb6").putValue();
    }
    app.lookup("rdb6").redraw();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx6ValueChange(e){
    var cbx6 = e.control;
    
    if(app.lookup("cbx6").value == "Y"){
        if(app.lookup("rdb7").value == null){
            app.lookup("rdb7").putValue("1");    
        }
        
    } else {
        app.lookup("rdb7").putValue();
    }
    app.lookup("rdb7").redraw();
}

/*
 * "사후관리작성" 버튼(btnAdd3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd3Click(e){
    var btnAdd3 = e.control;

    var initValue={
        type : "CREATE",
        indexNo : util.DataSet.getValue(app, "dsList", 0, "INDEX_SN"),
        bbscttNo : util.DataSet.getValue(app, "dsList", 0, "BBSCTT_ESNTAL_NO"),
        bbscttCd : util.DataSet.getValue(app, "dsList", 0, "BBSCTT_TYPE_SE_CD")
    }
    util.Dialog.open(app, "app/couns/constt/bbsmcr/bbsmcrDetail_2", "사후관리 작성", 940, 760, function(){
        
    }, initValue);
    
}

/*
 * "연계상담
 * 보기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click3(e){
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
            app.lookup("grpUpdData").redraw();
  // alert("YC1388_YN 111 : "+app.lookup("dsList").getValue(0, "YC1388_YN"));
  // alert("MHW129_YN 222 : "+app.lookup("dsList").getValue(0, "MHW129_YN"));
  
            // 선택한 기타전문기관 텍스트 셋팅
            setEtcSpcltyInstSelNm();
        }
    }, initValue);
    
}

function openlink(data){    
// 사례대상자의뢰번호 Update 
    console.log("onBtn16Click....");
    util.openMainMenu(app, "app/itgcm/linkmng/outsd/linkTrprRqst", "사례대상자 의뢰 요청", function(){
        
    }, data);  
}


